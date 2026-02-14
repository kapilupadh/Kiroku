const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
    try {
        const { email, password, username, firstName, lastName } = req.body;

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        const existingProfile = await prisma.profile.findUnique({ where: { username } });
        if (existingProfile) return res.status(400).json({ message: "Username already taken" });

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create User and Profile
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                profile: {
                    create: {
                        username,
                        // For now we don't have first/last name in profile table in schema, 
                        // but Supabase had them in metadata. We'll strict to schema for now.
                        avatarUrl: null
                    }
                }
            },
            include: { profile: true }
        });

        // Generate Token
        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({ success: true, token, user: { id: user.id, email: user.email, profile: user.profile } });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({ 
            where: { email },
            include: { profile: true }
        });

        if (!user) return res.status(400).json({ message: "Invalid credentials" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// ... existing login code ...

        res.json({ success: true, token, user: { id: user.id, email: user.email, profile: user.profile } });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// Get Profile
router.get('/profile/:userId', async (req, res) => {
    try {
        const profile = await prisma.profile.findUnique({
            where: { id: req.params.userId }
        });
        res.json(profile || null);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching profile" });
    }
});

// Update Profile (Upsert)
const authenticateToken = require('../middleware/auth');
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const { username, avatarUrl } = req.body;
        const userId = req.user.userId;

        // Validation for "Kiroku"
        if (username && username.toLowerCase().trim() === 'kiroku') {
            return res.status(400).json({ message: "Reserved name." });
        }

        const profile = await prisma.profile.upsert({
            where: { id: userId },
            update: { username, avatarUrl },
            create: { id: userId, username, avatarUrl }
        });

        res.json({ success: true, profile });
    } catch (error) {
        console.error(error);
        if (error.code === 'P2002') {
             return res.status(400).json({ message: "Username already taken." });
        }
        res.status(500).json({ message: "Error updating profile" });
    }
});

// --- PASSWORD RESET ---
const sendEmail = require('../utils/mailer');
const crypto = require('crypto');

// 1. Forgot Password (Send OTP)
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });
        
        if (!user) {
            // Security: Don't reveal if user exists
            // But for MVP/UX we might want to say "Use a registered email"
            return res.status(404).json({ message: "User not found" });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Save to DB (Plain text for MVP, hash in prod)
        // Expiry 15 mins
        await prisma.user.update({
            where: { id: user.id },
            data: {
                resetToken: otp,
                resetTokenExpiry: new Date(Date.now() + 15 * 60 * 1000)
            }
        });

        // Send Email
        const emailSent = await sendEmail(
            email,
            "Kiroku Password Reset Code",
            `<div style="font-family: sans-serif; padding: 20px;">
                <h2>Password Reset Request</h2>
                <p>Your verification code is:</p>
                <h1 style="color: #4F46E5; letter-spacing: 5px;">${otp}</h1>
                <p>This code expires in 15 minutes.</p>
             </div>`
        );

        if (emailSent) {
            res.json({ success: true, message: "Verification code sent to email." });
        } else {
            res.status(500).json({ message: "Failed to send email. Check credentials." });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// 2. Reset Password (Verify OTP + New Pass)
router.post('/reset-password', async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        
        const user = await prisma.user.findUnique({ where: { email } });
        
        if (!user) return res.status(404).json({ message: "User not found" });

        // Verify Token
        if (
            !user.resetToken || 
            user.resetToken !== otp || 
            new Date() > new Date(user.resetTokenExpiry)
        ) {
            return res.status(400).json({ message: "Invalid or expired code" });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update User
        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                resetToken: null,
                resetTokenExpiry: null
            }
        });

        res.json({ success: true, message: "Password reset successful. Please login." });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
