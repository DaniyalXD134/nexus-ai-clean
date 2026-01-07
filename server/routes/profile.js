import express from 'express';
import bcrypt from 'bcrypt';
import { body, validationResult } from 'express-validator';
import db from '../config/db.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Validation rules
const profileUpdateValidation = [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().normalizeEmail().withMessage('Invalid email format'),
    body('password').optional().isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
];

// GET /api/profile - Get current user profile
router.get('/', authMiddleware, (req, res) => {
    db.get('SELECT id, name, email, avatar, plan FROM users WHERE id = ?', [req.user.userId], (err, user) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user
        });
    });
});

// PUT /api/profile - Update user profile
router.put('/', authMiddleware, profileUpdateValidation, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array().map(e => e.msg)
        });
    }

    const { name, email, password } = req.body;
    const userId = req.user.userId;

    try {
        // Check if email is being changed and if it's already taken
        if (email) {
            db.get('SELECT id FROM users WHERE email = ? AND id != ?', [email, userId], async (err, existingUser) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Database error'
                    });
                }

                if (existingUser) {
                    return res.status(400).json({
                        success: false,
                        message: 'Email already in use'
                    });
                }

                await updateUser();
            });
        } else {
            await updateUser();
        }

        async function updateUser() {
            const updates = [];
            const values = [];

            if (name) {
                updates.push('name = ?');
                values.push(name);
            }

            if (email) {
                updates.push('email = ?');
                values.push(email);
                updates.push('avatar = ?');
                values.push(`https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`);
            }

            let requireReauth = false;
            if (password) {
                const hashedPassword = await bcrypt.hash(password, 10);
                updates.push('password = ?');
                values.push(hashedPassword);
                requireReauth = true;
            }

            updates.push('updated_at = CURRENT_TIMESTAMP');
            values.push(userId);

            if (updates.length === 1) { // Only updated_at
                return res.status(400).json({
                    success: false,
                    message: 'No fields to update'
                });
            }

            const query = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;

            db.run(query, values, function (err) {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Failed to update profile'
                    });
                }

                // Get updated user
                db.get('SELECT id, name, email, avatar, plan FROM users WHERE id = ?', [userId], (err, user) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: 'Database error'
                        });
                    }

                    res.json({
                        success: true,
                        requireReauth,
                        user
                    });
                });
            });
        }
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

export default router;
