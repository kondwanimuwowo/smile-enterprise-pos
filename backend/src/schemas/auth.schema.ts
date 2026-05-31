import { z } from 'zod';

export const loginSchema = z.object({
    body: z.object({
        email: z.string().email('Valid email is required'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
    }),
});

export const registerSchema = z.object({
    body: z.object({
        email: z.string().email('Valid email is required'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        fullName: z.string().min(1, 'Full name is required'),
        phone: z.string().optional(),
        role: z.enum(['ADMIN', 'CASHIER']).optional(),
    }),
});
