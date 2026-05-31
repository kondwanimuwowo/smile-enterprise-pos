import { z } from 'zod';

export const updateSettingsSchema = z.object({
    body: z.object({
        storeName: z.string().min(1, 'Store name is required').optional(),
        storeId: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email('Valid email is required').optional(),
        tpin: z.string().optional(),
        vatEnabled: z.boolean().optional(),
        taxRate: z.coerce.number().min(0).max(100).optional(),
        currency: z.string().length(3, 'Currency must be a 3-letter code').optional(),
        timezone: z.string().optional(),
    }),
});
