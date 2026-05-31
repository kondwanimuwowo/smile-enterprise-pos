import { z } from 'zod';

export const createSaleSchema = z.object({
    body: z.object({
        items: z
            .array(
                z.object({
                    productId: z.string().uuid(),
                    quantity: z.coerce.number().int().positive(),
                    unitPrice: z.coerce.number().positive(),
                })
            )
            .min(1, 'At least one item is required'),
        paymentMethod: z.enum(['CASH', 'CARD', 'MOBILE_MONEY', 'BANK_TRANSFER']),
        amountTendered: z.coerce.number().nonnegative(),
        notes: z.string().optional(),
    }),
});
