import express from 'express';
import db from '../config/db.js';

const router = express.Router();

// Middleware to check auth (simplified)
const requireAuth = (req, res, next) => {
    // In real app, verify JWT here. 
    // Assuming auth middleware is applied globally or simple check:
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: 'Unauthorized' });
    // For now proceed (or implement real verify middleware reuse)
    next();
};

// GET /api/images
router.get('/', requireAuth, (req, res) => {
    // Extract userId from token in headers (logic omitted for brevity, assuming req.user set by valid auth middleware)
    // For now, accept userId via query for simplicity or mock (real implementation needs fully wired auth middleware)
    const { userId } = req.query;

    db.all('SELECT * FROM images WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, images: rows });
    });
});

// POST /api/images
router.post('/', requireAuth, (req, res) => {
    const { userId, prompt, imageUrl } = req.body;
    const id = Date.now().toString(); // Simple ID

    db.run(
        'INSERT INTO images (id, user_id, prompt, image_url) VALUES (?, ?, ?, ?)',
        [id, userId, prompt, imageUrl],
        function (err) {
            if (err) return res.status(500).json({ success: false, message: 'Failed to save image' });
            res.json({ success: true, image: { id, userId, prompt, imageUrl } });
        }
    );
});

export default router;
