const express = require('express');
const authenticateToken = require('../middleware/auth');
const prisma = require('../utils/prisma');

const router = express.Router();

// --- ANIME CACHE (PUBLIC but internal use) ---
// We can expose this if we want backend to proxy Jikan requests, 
// OR simpler: frontend checks this endpoint before hitting Jikan.

router.get('/cache/:queryKey', async (req, res) => {
    try {
        const { queryKey } = req.params;
        const cache = await prisma.animeCache.findUnique({
            where: { queryKey }
        });
        
        if (cache) {
            // Check expiry? For now assuming permanent cache like before
            res.json({ success: true, data: cache.rawData });
        } else {
            res.status(404).json({ success: false });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Cache Error" });
    }
});

router.post('/cache', async (req, res) => {
    try {
        const { queryKey, rawData } = req.body;
        
        // Upsert cache
        await prisma.animeCache.upsert({
            where: { queryKey },
            update: { rawData },
            create: { queryKey, rawData }
        });
        
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Cache Save Error" });
    }
});

// --- USER LIBRARY ---

// Get Library
router.get('/library', authenticateToken, async (req, res) => {
    try {
        const library = await prisma.userLibrary.findMany({
            where: { userId: req.user.userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(library);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching library" });
    }
});

// Add to Library
router.post('/library', authenticateToken, async (req, res) => {
    try {
        const { animeId, title, poster, score, status, review, isPublic, rawData } = req.body;
        console.log("📚 POST /library Request:", { userId: req.user.userId, animeId, title });
        
        const entry = await prisma.userLibrary.upsert({
            where: {
                userId_animeId: {
                    userId: req.user.userId,
                    animeId: animeId
                }
            },
            update: { title, poster, score, status, review, isPublic, rawData },
            create: {
                userId: req.user.userId,
                animeId,
                title,
                poster,
                score,
                status,
                review,
                isPublic,
                rawData
            }
        });
        
        res.json({ success: true, entry });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error adding to library" });
    }
});

// Remove from Library
router.delete('/library/:animeId', authenticateToken, async (req, res) => {
    try {
        const animeId = parseInt(req.params.animeId);
        
        await prisma.userLibrary.delete({
            where: {
                userId_animeId: {
                    userId: req.user.userId,
                    animeId: animeId
                }
            }
        });
        
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error removing from library" });
    }
});

module.exports = router;
