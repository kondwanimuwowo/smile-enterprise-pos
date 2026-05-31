import { z } from 'zod';

export const createCategorySchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Category name is required'),
        description: z.string().optional(),
        parentId: z.string().uuid('Invalid parent category ID').optional(),
    }),
});
