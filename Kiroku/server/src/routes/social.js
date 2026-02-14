const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const db = prisma;
const authenticateToken = require('../middleware/auth');

// 1. Follow User
router.post('/follow/:userId', authenticateToken, async (req, res) => {
    try {
        const followerId = req.user.id;
        const followingId = req.params.userId;

        if (followerId === followingId) {
            return res.status(400).json({ message: "You cannot follow yourself" });
        }

        // Check if already following
        const existing = await db.follow.findUnique({
            where: {
                followerId_followingId: {
                    followerId,
                    followingId
                }
            }
        });

        if (existing) {
             // Unfollow logic if exists? Or separate endpoint? 
             // Let's make it a toggle or strict follow. Let's do Toggle for ease.
             await db.follow.delete({
                 where: { id: existing.id }
             });
             return res.json({ success: true, message: "Unfollowed", isFollowing: false });
        } else {
            await db.follow.create({
                data: {
                    followerId,
                    followingId
                }
            });
            return res.json({ success: true, message: "Followed", isFollowing: true });
        }
    } catch (error) {
        console.error("Follow Error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// 2. Get Followers
router.get('/:userId/followers', async (req, res) => {
    try {
        const followers = await db.follow.findMany({
            where: { followingId: req.params.userId },
            include: { follower: { include: { profile: true } } }
        });
        res.json(followers.map(f => ({
            id: f.follower.id,
            username: f.follower.profile?.username,
            avatar: f.follower.profile?.avatarUrl
        })));
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// 3. Get Following
router.get('/:userId/following', async (req, res) => {
    try {
        const following = await db.follow.findMany({
            where: { followerId: req.params.userId },
            include: { following: { include: { profile: true } } }
        });
        res.json(following.map(f => ({
            id: f.following.id,
            username: f.following.profile?.username,
            avatar: f.following.profile?.avatarUrl
        })));
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// 4. Check Follow Status
router.get('/status/:userId', authenticateToken, async (req, res) => {
    try {
        const existing = await db.follow.findUnique({
            where: {
                followerId_followingId: {
                    followerId: req.user.id,
                    followingId: req.params.userId
                }
            }
        });
        res.json({ isFollowing: !!existing });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
