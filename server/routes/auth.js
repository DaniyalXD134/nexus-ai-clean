import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import db from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Validation rules
const signupValidation = [
    body('email').isEmail().normalizeEmail().withMessage('Invalid email format'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('name').trim().notEmpty().withMessage('Name is required')
];

const loginValidation = [
    body('email').isEmail().normalizeEmail().withMessage('Invalid email format'),
    body('password').notEmpty().withMessage('Password is required')
];

// POST /api/auth/signup
router.post('/signup', (req, res) => {
    const { name, email, password } = req.body;

    if (!email || !password || !name) {
        return res.status(400).json({
            success: false,
            message: 'All fields required'
        });
    }

    // Generate mock token for frontend compatibility
    const token = jwt.sign(
        { userId: "test-user-id", email },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '15m' }
    );

    return res.status(201).json({
        success: true,
        token,
        user: {
            id: "test-user-id",
            name,
            email,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
            plan: "free"
        }
    });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    // TEST USER
    const TEST_EMAIL = "gamerregency90@gmail.com";
    const TEST_PASSWORD = "123456";

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Missing fields"
        });
    }

    if (email !== TEST_EMAIL || password !== TEST_PASSWORD) {
        return res.status(401).json({
            success: false,
            message: "Login failed"
        });
    }

    // Generate mock token for frontend compatibility
    const token = jwt.sign(
        { userId: "test-user-id", email: TEST_EMAIL },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '15m' }
    );

    return res.json({
        success: true,
        message: "Login successful",
        token,
        user: {
            id: "test-user-id",
            email,
            name: "Test User",
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
            plan: "free"
        }
    });
});

// POST /api/auth/2fa/setup
router.post('/2fa/setup', async (req, res) => {
    const { userId } = req.body; // In real app, get from middleware req.user
    // Mock user identification via body for now or assumes authenticated session
    // Ideally this route is protected by JWT middleware. 
    // Let's assume passed ID is safe-ish for this demo context or we'd parse token.

    // Generate secret
    const secret = speakeasy.generateSecret({ name: 'NexusAI' });

    // Save temp secret to DB (or just return it and save on verify)
    db.run('UPDATE users SET two_factor_secret = ? WHERE id = ?', [secret.base32, userId], (err) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });

        QRCode.toDataURL(secret.otpauth_url, (err, data_url) => {
            res.json({ success: true, secret: secret.base32, qrCode: data_url });
        });
    });
});

// POST /api/auth/2fa/verify
router.post('/2fa/verify', async (req, res) => {
    const { userId, token } = req.body;

    db.get('SELECT two_factor_secret FROM users WHERE id = ?', [userId], (err, user) => {
        if (err || !user) return res.status(500).json({ success: false, message: 'User not found' });

        const verified = speakeasy.totp.verify({
            secret: user.two_factor_secret,
            encoding: 'base32',
            token: token
        });

        if (verified) {
            db.run("UPDATE users SET two_factor_enabled = 'true' WHERE id = ?", [userId], (err) => {
                if (err) return res.status(500).json({ success: false });
                res.json({ success: true, message: '2FA Enabled' });
            });
        } else {
            res.status(400).json({ success: false, message: 'Invalid Token' });
        }
    });
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ success: false, message: 'Refresh Token Required' });

    try {
        // Verify token first
        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

        // Check DB
        db.get('SELECT * FROM users WHERE id = ? AND refresh_token = ?', [decoded.userId, refreshToken], (err, user) => {
            if (err || !user) return res.status(403).json({ success: false, message: 'Invalid Refresh Token' });

            // Issue new tokens
            const newToken = jwt.sign(
                { userId: user.id, email: user.email, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: '15m' }
            );

            // Optionally rotate refresh token here
            res.json({ success: true, token: newToken });
        });
    } catch (err) {
        return res.status(403).json({ success: false, message: 'Invalid Refresh Token' });
    }
});

// POST /api/auth/forgot-password (Mock)
router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    // In real app: generate token, save to password_reset_tokens, send email.
    // Here we just mock success
    res.json({ success: true, message: 'If user exists, email sent (Mock)' });
});

export default router;
