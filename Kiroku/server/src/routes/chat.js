const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const db = prisma;
const authenticateToken = require('../middleware/auth');
const { encrypt, decrypt } = require('../utils/encryption');

// 1. Get My Conversations (with latest message)
router.get('/conversations', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Find conversations where user is a participant
        const conversations = await db.conversation.findMany({
            where: {
                participants: {
                    some: { userId }
                }
            },
            include: {
                participants: {
                    include: {
                        user: {
                            include: { profile: true }
                        }
                    }
                },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1
                }
            },
            orderBy: { updatedAt: 'desc' }
        });

        // Format for frontend
        const formatted = conversations.map(c => {
            const otherParticipants = c.participants.filter(p => p.userId !== userId);
            // Decrypt latest message preview
            let lastMessage = null;
            if (c.messages.length > 0) {
                 const msg = c.messages[0];
                 try {
                     lastMessage = decrypt(msg.content, msg.iv);
                 } catch (e) {
                     lastMessage = "Error decrypting message";
                 }
            }

            return {
                id: c.id,
                participants: otherParticipants.map(p => ({
                    id: p.user.id,
                    username: p.user.profile?.username || "Unknown",
                    avatar: p.user.profile?.avatarUrl
                })),
                lastMessage,
                updatedAt: c.updatedAt
            };
        });

        res.json(formatted);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// 1.5 Get Specific Conversation (for starting chat)
router.get('/conversations/:id', authenticateToken, async (req, res) => {
    try {
        const conversation = await db.conversation.findUnique({
            where: { id: req.params.id },
            include: {
                participants: {
                    include: {
                        user: {
                            include: { profile: true }
                        }
                    }
                }
            }
        });

        if (!conversation) return res.status(404).json({ message: "Not found" });

        // Check Access
        const isParticipant = conversation.participants.some(p => p.userId === req.user.id);
        if(!isParticipant) return res.status(403).json({ message: "Access denied" });

        const otherParticipants = conversation.participants.filter(p => p.userId !== req.user.id);

        res.json({
            id: conversation.id,
            participants: otherParticipants.map(p => ({
                id: p.user.id,
                username: p.user.profile?.username || "Unknown",
                avatar: p.user.profile?.avatarUrl
            })),
            updatedAt: conversation.updatedAt
        });

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// 2. Get Messages for a Conversation
router.get('/conversations/:id/messages', authenticateToken, async (req, res) => {
    try {
        const conversationId = req.params.id;
        
        // Verify participation
        const access = await db.participant.findFirst({
            where: { conversationId, userId: req.user.id }
        });

        if (!access) return res.status(403).json({ message: "Not a participant" });

        const messages = await db.message.findMany({
            where: { conversationId },
            orderBy: { createdAt: 'asc' },
            take: 50 // Pagination later
        });

        const decryptedMessages = messages.map(m => {
            try {
                return {
                    id: m.id,
                    content: decrypt(m.content, m.iv),
                    senderId: m.senderId,
                    createdAt: m.createdAt
                };
            } catch (e) {
                return { ...m, content: "Message Corrupted" };
            }
        });

        res.json(decryptedMessages);

    } catch (error) {
         console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// 3. Start Conversation (or get existing)
router.post('/conversations', authenticateToken, async (req, res) => {
    try {
        const { targetUserId } = req.body;
        const myId = req.user.id;

        // Check if existing DM
        // Complicated query: Find convos where BOTH are participants and ONLY them (for DM)
        // For MVP, if we find ANY common convo usage, return it? No, groups exist.
        // Let's keep it simple: Just create one for now, or find strictly pair.
        
        // Find convos I am in
        const myConvos = await db.participant.findMany({
            where: { userId: myId },
            select: { conversationId: true }
        });
        
        const myConvoIds = myConvos.map(c => c.conversationId);

        // Find common convos with target
        const commonConvo = await db.participant.findFirst({
            where: {
                userId: targetUserId,
                conversationId: { in: myConvoIds }
            }
        });

        if (commonConvo) {
            return res.json({ id: commonConvo.conversationId, isNew: false });
        }

        // Create new
        const newConvo = await db.conversation.create({
            data: {
                participants: {
                    create: [
                        { userId: myId },
                        { userId: targetUserId }
                    ]
                }
            }
        });

        res.json({ id: newConvo.id, isNew: true });

    } catch (error) {
         console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// 4. Send Message
router.post('/conversations/:id/messages', authenticateToken, async (req, res) => {
    try {
        const conversationId = req.params.id;
        const { content } = req.body;
        const senderId = req.user.id;

        // Verify participation
         const access = await db.participant.findFirst({
            where: { conversationId, userId: req.user.id }
        });
        if (!access) return res.status(403).json({ message: "Not a participant" });

        // Encrypt
        const { content: encrypted, iv } = encrypt(content);

        const message = await db.message.create({
            data: {
                conversationId,
                senderId,
                content: encrypted,
                iv
            }
        });

        // Update conversation timestamp
        await db.conversation.update({
            where: { id: conversationId },
            data: { updatedAt: new Date() }
        });
        
        // Return decrypted for the sender to confirm
        const payload = {
            id: message.id,
            content, // Return original content
            senderId,
            createdAt: message.createdAt
        };

        // Emit to room
        req.io.to(conversationId).emit('receive_message', payload);

        res.json(payload);

    } catch (error) {
         console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
