import { rateLimit } from 'express-rate-limit'; // Wait, I don't have this package.
// Custom implementation
const rateLimitMap = new Map();

export const rateLimiter = (options) => {
    const windowMs = options.windowMs || 15 * 60 * 1000; // 15 minutes
    const max = options.max || 100;
    const message = options.message || 'Too many requests, please try again later.';

    return (req, res, next) => {
        const ip = req.ip;
        const now = Date.now();

        if (!rateLimitMap.has(ip)) {
            rateLimitMap.set(ip, { count: 1, startTime: now });
        } else {
            const data = rateLimitMap.get(ip);
            if (now - data.startTime < windowMs) {
                if (data.count >= max) {
                    return res.status(429).json({ success: false, message });
                }
                data.count++;
            } else {
                data.count = 1;
                data.startTime = now;
            }
        }
        next();
    };
};
