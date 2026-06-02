import { Router } from 'express';
import { AuthService } from '../services/auth.service';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import { loginSchema, registerSchema } from '../schemas/auth.schema';
import { writeAuditLog } from '../utils/audit';

const router = Router();
const authService = new AuthService();

// Simple in-memory rate limiter for login
const loginAttempts = new Map<string, { count: number; lockUntil?: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15-minute window
const LOCK_MS = 5 * 60 * 1000; // 5-minute lockout

const checkRateLimit = (key: string) => {
    const now = Date.now();
    const entry = loginAttempts.get(key);
    if (entry?.lockUntil && entry.lockUntil > now) {
        return { blocked: true };
    }
    return { blocked: false };
};

const recordFailure = (key: string) => {
    const now = Date.now();
    const entry = loginAttempts.get(key) || { count: 0 };
    const count = entry.count + 1;
    if (count >= MAX_ATTEMPTS) {
        loginAttempts.set(key, { count, lockUntil: now + LOCK_MS });
    } else {
        loginAttempts.set(key, { count, lockUntil: entry.lockUntil });
    }
};

const recordSuccess = (key: string) => {
    loginAttempts.delete(key);
};

// Login profiles route (public, minimal account list for card-based login UI)
router.get('/login-profiles', async (_req, res) => {
    try {
        const profiles = await authService.getLoginProfiles();
        res.json({
            success: true,
            data: profiles
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to load login profiles'
        });
    }
});

// Login route
router.post('/login', validate(loginSchema), async (req, res) => {
    try {
        const { email, password } = req.body;

        const key = email.toLowerCase();
        const rate = checkRateLimit(key);
        if (rate.blocked) {
            return res.status(429).json({
                success: false,
                message: 'Too many attempts. Please try again in 15 minutes.'
            });
        }

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const result = await authService.login({ email, password });
        recordSuccess(key);

        writeAuditLog({
            userId: result.user.id,
            action: 'LOGIN_SUCCESS',
            entityType: 'USER',
            entityId: result.user.id,
            ipAddress: req.ip,
            userAgent: req.get('user-agent'),
        });

        res.json({
            success: true,
            message: 'Login successful',
            data: result
        });
    } catch (error: any) {
        if (req.body?.email) {
            recordFailure(req.body.email.toLowerCase());
            writeAuditLog({
                action: 'LOGIN_FAILED',
                entityType: 'USER',
                newValues: { email: req.body.email },
                ipAddress: req.ip,
                userAgent: req.get('user-agent'),
            });
        }
        res.status(401).json({
            success: false,
            message: error.message
        });
    }
});

// Register route (admin only)
router.post('/register', authenticate, authorize('ADMIN'), validate(registerSchema), async (req, res) => {
    try {
        const { email, password, fullName, phone, role } = req.body;

        const result = await authService.register({
            email,
            password,
            fullName,
            phone,
            role: role || 'CASHIER'
        });

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: result
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Get current user profile
router.get('/profile', authenticate, async (req, res) => {
    res.json({
        success: true,
        data: req.user
    });
});

export default router;
