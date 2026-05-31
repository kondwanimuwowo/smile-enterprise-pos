import { z } from 'zod';

export const createProductSchema = z.object({
    body: z.object({
        barcode: z.string().optional(),
        sku: z.string().min(1, 'SKU is required'),
        name: z.string().min(1, 'Name is required'),
        description: z.string().optional(),
        categoryId: z.string().uuid().optional(),
        unitPrice: z.coerce.number().positive('Unit price must be positive'),
        costPrice: z.coerce.number().positive('Cost price must be positive'),
        quantity: z.coerce.number().int().nonnegative().optional(),
        minStockLevel: z.coerce.number().int().nonnegative().optional(),
        maxStockLevel: z.coerce.number().int().nonnegative().optional(),
        unitOfMeasure: z.string().optional(),
        supplierId: z.string().uuid().optional(),
        location: z.string().optional(),
        aviationSpecific: z.any().optional(),
    }),
});

export const updateProductSchema = z.object({
    body: z.object({
        barcode: z.string().optional(),
        sku: z.string().optional(),
        name: z.string().optional(),
        description: z.string().optional(),
        categoryId: z.string().uuid().optional(),
        unitPrice: z.coerce.number().positive().optional(),
        costPrice: z.coerce.number().positive().optional(),
        quantity: z.coerce.number().int().nonnegative().optional(),
        minStockLevel: z.coerce.number().int().nonnegative().optional(),
        maxStockLevel: z.coerce.number().int().nonnegative().optional(),
        unitOfMeasure: z.string().optional(),
        supplierId: z.string().uuid().optional(),
        location: z.string().optional(),
        aviationSpecific: z.any().optional(),
    }),
});
