import { z } from 'zod';

export const createUserSchema = z.object({
    body: z.object({
        email: z.string().email('Valid email is required'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        fullName: z.string().min(1, 'Full name is required'),
        role: z.enum(['ADMIN', 'CASHIER'], { error: 'Role must be ADMIN or CASHIER' }),
    }),
});

export const updateUserSchema = z.object({
    body: z.object({
        email: z.string().email('Valid email is required').optional(),
        fullName: z.string().min(1, 'Full name is required').optional(),
        role: z.enum(['ADMIN', 'CASHIER']).optional(),
        isActive: z.boolean().optional(),
    }),
});

export const updateProfileSchema = z.object({
    body: z.object({
        email: z.string().email('Valid email is required'),
        fullName: z.string().min(1, 'Full name is required'),
        phone: z.string().optional(),
    }),
});

export const changePasswordSchema = z.object({
    body: z.object({
        currentPassword: z.string().min(1, 'Current password is required'),
        newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    }),
});

export const resetPasswordSchema = z.object({
    body: z.object({
        newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    }),
});
