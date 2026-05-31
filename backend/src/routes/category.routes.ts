import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import { createCategorySchema } from '../schemas/category.schema';

const router = Router();

// List categories
router.get('/', authenticate, async (_req, res) => {
    try {
        const categories = await prisma.category.findMany({
            orderBy: { name: 'asc' }
        });
        res.json({ success: true, data: categories });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to fetch categories' });
    }
});

// Create category (admin)
router.post('/', authenticate, authorize('ADMIN', 'CASHIER'), validate(createCategorySchema), async (req, res) => {
    try {
        const { name, description, parentId } = req.body;

        // prevent dupes (case-insensitive)
        const existing = await prisma.category.findFirst({
            where: { name: name }
        });
        if (existing) {
            return res.status(400).json({ success: false, message: 'Category already exists' });
        }

        const cat = await prisma.category.create({
            data: { name, description, parentId: parentId || null }
        });
        res.status(201).json({ success: true, data: cat });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to create category' });
    }
});

export default router;
