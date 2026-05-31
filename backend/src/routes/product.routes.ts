import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { Prisma } from '@prisma/client';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import { createProductSchema, updateProductSchema } from '../schemas/product.schema';

const router = Router();
const toNumber = (val: any, fallback = 0) => {
    const num = typeof val === 'string' ? parseFloat(val) : Number(val);
    return Number.isFinite(num) ? num : fallback;
};

const generateInternalBarcode = async (): Promise<string> => {
    for (let i = 0; i < 10; i++) {
        const candidate = `INT-${Date.now()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
        const exists = await prisma.product.findUnique({ where: { barcode: candidate } });
        if (!exists) return candidate;
    }
    // extremely unlikely fallback
    return `INT-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
};

// Get low stock products (must be before /:id routes)
router.get('/low-stock', authenticate, async (_req, res) => {
    try {
        // Prisma SQLite doesn't allow field-to-field compare in where; filter in JS.
        const products = await prisma.product.findMany({
            where: { isActive: true },
            include: { category: true },
            orderBy: { quantity: 'asc' }
        });

        const low = products.filter(p => {
            const min = p.minStockLevel ?? 0;
            return p.quantity <= min;
        });

        res.json({
            success: true,
            data: low
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch low stock products',
        });
    }
});

// Get all products (with pagination)
router.get('/', authenticate, async (req, res) => {
    try {
        const { page = 1, limit = 20, search, category, status } = req.query;
        const skip = (Number(page) - 1) * Number(limit);

        const where: any = {};

        if (status === 'archived') {
            where.isActive = false;
        } else if (status === 'all') {
            // no isActive filter
        } else {
            // default behavior remains active products only
            where.isActive = true;
        }

        if (search) {
            where.OR = [
                { name: { contains: search as string, mode: 'insensitive' } },
                { barcode: { contains: search as string } },
                { sku: { contains: search as string } }
            ];
        }

        if (category) {
            where.categoryId = category;
        }

        const [products, total] = await Promise.all([
            prisma.product.findMany({
                where,
                include: {
                    category: true,
                    supplier: true
                },
                skip,
                take: Number(limit),
                orderBy: { name: 'asc' }
            }),
            prisma.product.count({ where })
        ]);

        res.json({
            success: true,
            data: products,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / Number(limit))
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch products',
        });
    }
});

// Get product by barcode
router.get('/barcode/:barcode', authenticate, async (req, res) => {
    try {
        const { barcode } = req.params;

        const product = await prisma.product.findUnique({
            where: { barcode },
            include: {
                category: true
            }
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            data: product
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch product',
        });
    }
});

// Create new product (admin only)
router.post('/', authenticate, authorize('ADMIN', 'CASHIER'), validate(createProductSchema), async (req, res) => {
    try {
        const {
            barcode,
            sku,
            name,
            description,
            categoryId,
            unitPrice,
            costPrice,
            quantity,
            minStockLevel,
            maxStockLevel,
            unitOfMeasure,
            supplierId,
            location,
            aviationSpecific
        } = req.body;

        // Validate required fields
        if (!sku || !name || !unitPrice || !costPrice) {
            return res.status(400).json({
                success: false,
                message: 'SKU, name, unit price, and cost price are required'
            });
        }

        const resolvedBarcode = (barcode && String(barcode).trim())
            ? String(barcode).trim()
            : await generateInternalBarcode();

        // Check if barcode already exists
        const existingProduct = await prisma.product.findUnique({
            where: { barcode: resolvedBarcode }
        });

        if (existingProduct) {
            return res.status(400).json({
                success: false,
                message: 'Product with this barcode already exists'
            });
        }

        const parsedUnitPrice = toNumber(unitPrice);
        const parsedCostPrice = toNumber(costPrice);
        const parsedQuantity = Math.max(0, Math.floor(toNumber(quantity)));
        const parsedMin = Math.max(0, Math.floor(toNumber(minStockLevel, 10)));
        const parsedMax = Math.max(parsedMin, Math.floor(toNumber(maxStockLevel, 100)));

        const product = await prisma.product.create({
            data: {
                barcode: resolvedBarcode,
                sku,
                name,
                description,
                categoryId,
                unitPrice: parsedUnitPrice,
                costPrice: parsedCostPrice,
                quantity: parsedQuantity,
                minStockLevel: parsedMin,
                maxStockLevel: parsedMax,
                unitOfMeasure: unitOfMeasure || 'pieces',
                supplierId,
                location,
                aviationSpecific: aviationSpecific
                    ? typeof aviationSpecific === 'string'
                        ? aviationSpecific
                        : JSON.stringify(aviationSpecific)
                    : '',
                isActive: true
            }
        });

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product
        });
    } catch (error: any) {
        console.error('Create product error:', error);
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2002') {
                return res.status(400).json({
                    success: false,
                    message: 'A product with the same barcode or SKU already exists.'
                });
            }
            if (error.code === 'P2003') {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid category or supplier reference.'
                });
            }
            if (error.code === 'P2022') {
                return res.status(500).json({
                    success: false,
                    message: 'Database schema is outdated. Please run migrations and restart the app.'
                });
            }
        }
        res.status(500).json({
            success: false,
            message: 'Failed to create product',
        });
    }
});

// Update product (admin only)
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateProductSchema), async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        if (updateData.unitPrice !== undefined) {
            updateData.unitPrice = toNumber(updateData.unitPrice);
        }
        if (updateData.costPrice !== undefined) {
            updateData.costPrice = toNumber(updateData.costPrice);
        }
        // Quantity edits are blocked here; use /adjust for stock changes
        if (updateData.quantity !== undefined) {
            delete updateData.quantity;
        }
        if (updateData.minStockLevel !== undefined) {
            updateData.minStockLevel = Math.max(0, Math.floor(toNumber(updateData.minStockLevel)));
        }
        if (updateData.maxStockLevel !== undefined) {
            updateData.maxStockLevel = Math.max(
                updateData.minStockLevel ?? 0,
                Math.floor(toNumber(updateData.maxStockLevel))
            );
        }
        if (updateData.aviationSpecific !== undefined) {
            updateData.aviationSpecific =
                typeof updateData.aviationSpecific === 'string'
                    ? updateData.aviationSpecific
                    : JSON.stringify(updateData.aviationSpecific || '');
        }

        const existing = await prisma.product.findUnique({ where: { id } });
        const product = await prisma.product.update({
            where: { id },
            data: updateData
        });

        // Audit price changes
        if (existing && (updateData.unitPrice !== undefined || updateData.costPrice !== undefined)) {
            await prisma.auditLog.create({
                data: {
                    userId: req.user.id,
                    action: 'PRICE_CHANGE',
                    entityType: 'PRODUCT',
                    entityId: id,
                    oldValues: JSON.stringify({
                        unitPrice: existing.unitPrice,
                        costPrice: existing.costPrice
                    }),
                    newValues: JSON.stringify({
                        unitPrice: updateData.unitPrice ?? existing.unitPrice,
                        costPrice: updateData.costPrice ?? existing.costPrice
                    })
                }
            });
        }

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error: any) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2002') {
                return res.status(400).json({
                    success: false,
                    message: 'A product with the same barcode or SKU already exists.'
                });
            }
            if (error.code === 'P2003') {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid category or supplier reference.'
                });
            }
            if (error.code === 'P2022') {
                return res.status(500).json({
                    success: false,
                    message: 'Database schema is outdated. Please run migrations and restart the app.'
                });
            }
        }
        res.status(500).json({
            success: false,
            message: 'Failed to update product',
        });
    }
});

// Archive product (soft delete)
router.post('/:id/archive', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const product = await prisma.product.update({
            where: { id },
            data: { isActive: false }
        });
        res.json({ success: true, message: 'Product archived', data: product });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to archive product' });
    }
});

// Restore archived product
router.post('/:id/restore', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const product = await prisma.product.update({
            where: { id },
            data: { isActive: true }
        });
        res.json({ success: true, message: 'Product restored', data: product });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to restore product' });
    }
});

// Generate/assign internal barcode for a product (admin only)
router.post('/:id/generate-barcode', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const product = await prisma.product.findUnique({ where: { id } });
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const barcode = await generateInternalBarcode();
        const updated = await prisma.product.update({
            where: { id },
            data: { barcode }
        });

        res.json({
            success: true,
            message: 'Barcode generated successfully',
            data: { id: updated.id, barcode: updated.barcode }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to generate barcode' });
    }
});

// Adjust stock (admin only) with movement logging
router.post('/:id/adjust', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const { type, quantity, reason, supplier } = req.body;
        const qty = Number(quantity);
        const MAX_DELTA = 100000; // safety cap to avoid fat-fingered wipes/adds

        if (!['RESTOCK', 'USE'].includes(type)) {
            return res.status(400).json({ success: false, message: 'Invalid adjustment type' });
        }
        if (!Number.isFinite(qty) || qty <= 0) {
            return res.status(400).json({ success: false, message: 'Quantity must be greater than zero' });
        }
        if (Math.abs(qty) > MAX_DELTA) {
            return res.status(400).json({ success: false, message: 'Quantity change too large' });
        }
        if (type === 'USE' && (!reason || !String(reason).trim())) {
            return res.status(400).json({ success: false, message: 'Reason is required when removing stock' });
        }

        const product = await prisma.product.findUnique({ where: { id } });
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const previousQuantity = product.quantity;
        const newQuantity = type === 'RESTOCK'
            ? previousQuantity + qty
            : Math.max(0, previousQuantity - qty);

        const reasonText = reason || (type === 'RESTOCK' ? 'Restock' : 'Usage/Removal');
        const supplierNote = supplier ? ` [Supplier: ${supplier}]` : '';

        const updated = await prisma.$transaction(async (tx) => {
            const updatedProduct = await tx.product.update({
                where: { id },
                data: { quantity: newQuantity }
            });

            await tx.stockMovement.create({
                data: {
                    productId: id,
                    movementType: type,
                    quantityChange: newQuantity - previousQuantity,
                    previousQuantity,
                    newQuantity,
                    reason: `${reasonText}${supplierNote}`,
                    userId: req.user.id
                }
            });

            return updatedProduct;
        });

        res.json({
            success: true,
            message: 'Stock updated successfully',
            data: updated
        });
    } catch (error: any) {
        console.error('Stock adjust error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to adjust stock',
        });
    }
});

// Inventory history (admin only)
router.get('/stock-movements/history', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            type,
            userId,
            productId,
            startDate,
            endDate
        } = req.query;

        const where: any = {};
        if (type && typeof type === 'string') where.movementType = type;
        if (userId && typeof userId === 'string') where.userId = userId;
        if (productId && typeof productId === 'string') where.productId = productId;
        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) where.createdAt.gte = new Date(startDate as string);
            if (endDate) {
                const d = new Date(endDate as string);
                d.setHours(23, 59, 59, 999);
                where.createdAt.lte = d;
            }
        }

        const take = Math.min(Number(limit) || 50, 200);
        const skip = (Number(page) - 1) * take;

        const [movements, total] = await Promise.all([
            prisma.stockMovement.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                take,
                skip,
                include: {
                    product: { select: { name: true, barcode: true } },
                    user: { select: { fullName: true, email: true } }
                }
            }),
            prisma.stockMovement.count({ where })
        ]);

        res.json({
            success: true,
            data: movements,
            pagination: {
                page: Number(page),
                limit: take,
                total,
                pages: Math.ceil(total / take)
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch inventory history',
        });
    }
});

// Get product by ID (placed after specific routes to avoid conflicts)
router.get('/:id', authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const product = await prisma.product.findUnique({
            where: { id },
            include: { category: true, supplier: true }
        });

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.json({ success: true, data: product });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch product',
        });
    }
});

export default router;
