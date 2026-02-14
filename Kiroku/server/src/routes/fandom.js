const express = require('express');
const authenticateToken = require('../middleware/auth');
const prisma = require('../utils/prisma');

const router = express.Router();

// --- POSTS ---

// Get All Posts
router.get('/posts', async (req, res) => {
    try {
        const posts = await prisma.post.findMany({
            include: {
                user: {
                    include: { profile: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        // Format for frontend (flatten user/profile)
        const formatted = posts.map(post => ({
            id: post.id,
            content: post.content,
            likes_count: post.likesCount,
            comments_count: post.commentsCount,
            created_at: post.createdAt,
            user_id: post.userId,
            profiles: post.user.profile // Frontend expects this structure
        }));

        res.json(formatted);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching posts" });
    }
});

// Create Post
router.post('/posts', authenticateToken, async (req, res) => {
    try {
        const { content } = req.body;
        const post = await prisma.post.create({
            data: {
                content,
                userId: req.user.userId
            },
            include: {
                user: { include: { profile: true } }
            }
        });

        // Format
        const formatted = {
            id: post.id,
            content: post.content,
            likes_count: post.likesCount,
            comments_count: post.commentsCount,
            created_at: post.createdAt,
            user_id: post.userId,
            profiles: post.user.profile
        };

        res.json({ success: true, post: formatted });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error creating post" });
    }
});

// --- LIKES ---

// Toggle Like
router.post('/likes', authenticateToken, async (req, res) => {
    try {
        const { postId } = req.body;
        const userId = req.user.userId;

        // Check if exists
        const existingLike = await prisma.like.findUnique({
            where: {
                userId_postId: { userId, postId }
            }
        });

        if (existingLike) {
            // Unlike
            await prisma.like.delete({ where: { id: existingLike.id } });
            await prisma.post.update({
                where: { id: postId },
                data: { likesCount: { decrement: 1 } }
            });
            res.json({ success: true, liked: false });
        } else {
            // Like
            await prisma.like.create({
                data: { userId, postId }
            });
            await prisma.post.update({
                where: { id: postId },
                data: { likesCount: { increment: 1 } }
            });
            res.json({ success: true, liked: true });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error toggling like" });
    }
});

// Get User Likes
router.get('/likes/:userId', async (req, res) => {
    try {
        const likes = await prisma.like.findMany({
            where: { userId: req.params.userId },
            select: { postId: true }
        });
        res.json(likes.map(l => l.postId));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching likes" });
    }
});

// --- COMMENTS ---

// Get Comments by Post
router.get('/comments/:postId', async (req, res) => {
    try {
        const comments = await prisma.comment.findMany({
            where: { postId: req.params.postId },
            include: {
                user: { include: { profile: true } }
            },
            orderBy: { createdAt: 'asc' }
        });

        const formatted = comments.map(c => ({
            id: c.id,
            content: c.content,
            created_at: c.createdAt,
            user_id: c.userId,
            post_id: c.postId,
            profiles: c.user.profile
        }));

        res.json(formatted);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching comments" });
    }
});

// Add Comment
router.post('/comments', authenticateToken, async (req, res) => {
    try {
        const { postId, content } = req.body;
        const comment = await prisma.comment.create({
            data: {
                content,
                postId,
                userId: req.user.userId
            },
            include: {
                user: { include: { profile: true } }
            }
        });

        await prisma.post.update({
            where: { id: postId },
            data: { commentsCount: { increment: 1 } }
        });

        const formatted = {
            id: comment.id,
            content: comment.content,
            created_at: comment.createdAt,
            user_id: comment.userId,
            post_id: comment.postId,
            profiles: comment.user.profile
        };

        res.json({ success: true, comment: formatted });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error adding comment" });
    }
});

// Delete Comment
router.delete('/comments/:commentId', authenticateToken, async (req, res) => {
    try {
        const { commentId } = req.params;
        const comment = await prisma.comment.findUnique({ where: { id: commentId } });

        if (!comment) return res.status(404).json({ message: "Comment not found" });
        if (comment.userId !== req.user.userId) return res.status(403).json({ message: "Unauthorized" });

        await prisma.comment.delete({ where: { id: commentId } });
        await prisma.post.update({
            where: { id: comment.postId },
            data: { commentsCount: { decrement: 1 } }
        });

        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error deleting comment" });
    }
});

module.exports = router;
