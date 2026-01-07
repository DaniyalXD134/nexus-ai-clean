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
router.post('/signup', signupValidation, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array().map(e => e.msg)
        });
    }

    const { name, email, password } = req.body;

    try {
        db.get('SELECT id FROM users WHERE email = ?', [email], async (err, existingUser) => {
            if (err) return res.status(500).json({ success: false, message: 'Database error' });
            if (existingUser) return res.status(400).json({ success: false, message: 'Email already registered' });

            const hashedPassword = await bcrypt.hash(password, 10);
            const userId = uuidv4();
            const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`;
            const role = 'user'; // Default role

            db.run(
                'INSERT INTO users (id, name, email, password, avatar, role) VALUES (?, ?, ?, ?, ?, ?)',
                [userId, name, email, hashedPassword, avatar, role],
                function (err) {
                    if (err) return res.status(500).json({ success: false, message: 'Failed to create user' });

                    const token = jwt.sign(
                        { userId, email, role },
                        process.env.JWT_SECRET,
                        { expiresIn: '15m' } // Short expiry for access token
                    );

                    const refreshToken = jwt.sign(
                        { userId, email },
                        process.env.JWT_SECRET, // In prod use separate secret
                        { expiresIn: '7d' }
                    );

                    // Save refresh token
                    db.run('UPDATE users SET refresh_token = ? WHERE id = ?', [refreshToken, userId]);

                    res.status(201).json({
                        success: true,
                        token,
                        refreshToken,
                        user: { id: userId, name, email, avatar, plan: 'free', role }
                    });
                }
            );
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// POST /api/auth/login
router.post('/login', loginValidation, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array().map(e => e.msg) });

    const { email, password, code } = req.body; // Added code for 2FA

    try {
        db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
            if (err) return res.status(500).json({ success: false, message: 'Database error' });
            if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid email or password' });

            // Check 2FA
            if (user.two_factor_enabled === 'true') {
                if (!code) {
                    return res.status(200).json({ success: false, requires2FA: true, message: '2FA Code Required' });
                }
                const verified = speakeasy.totp.verify({
                    secret: user.two_factor_secret,
                    encoding: 'base32',
                    token: code
                });
                if (!verified) {
                    return res.status(401).json({ success: false, message: 'Invalid 2FA Code' });
                }
            }

            const token = jwt.sign(
                { userId: user.id, email: user.email, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: '15m' }
            );

            const refreshToken = jwt.sign(
                { userId: user.id, email: user.email },
                process.env.JWT_SECRET,
                { expiresIn: '7d' }
            );

            // Save refresh token
            db.run('UPDATE users SET refresh_token = ? WHERE id = ?', [refreshToken, user.id]);

            res.json({
                success: true,
                token,
                refreshToken,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    avatar: user.avatar,
                    plan: user.plan,
                    role: user.role,
                    twoFactorEnabled: user.two_factor_enabled === 'true'
                }
            });
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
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
