import { Router } from 'express';
import { SalesService } from '../services/sales.service';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import { createSaleSchema } from '../schemas/sales.schema';
import { prisma } from '../lib/prisma';
import { ReceiptPrinterService } from '../hardware/printer.service';
import { writeAuditLog } from '../utils/audit';

const router = Router();
const salesService = new SalesService();

// Create new sale
router.post('/', authenticate, validate(createSaleSchema), async (req, res) => {
    try {
        const saleData = {
            ...req.body,
            userId: req.user.id, // From auth middleware
        };

        const sale = await salesService.createSale(saleData);

        writeAuditLog({
            userId: req.user.id,
            action: 'SALE_CREATED',
            entityType: 'SALE',
            entityId: sale?.id,
            newValues: {
                receiptNumber: sale?.receiptNumber,
                totalAmount: sale?.totalAmount,
                paymentMethod: req.body.paymentMethod,
                itemCount: req.body.items?.length,
            },
            ipAddress: req.ip,
        });

        res.status(201).json({
            success: true,
            message: 'Sale completed successfully',
            data: sale,
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
});

// Get all sales
router.get('/', authenticate, async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            startDate,
            endDate,
            userId,
        } = req.query;

        const result = await salesService.getSales({
            page: Number(page),
            limit: Number(limit),
            startDate: startDate as string,
            endDate: endDate as string,
            userId: userId as string,
        });

        res.json({
            success: true,
            data: result.sales,
            pagination: result.pagination,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch sales',
        });
    }
});

// Get today's stats
router.get('/today-stats', authenticate, async (req, res) => {
    try {
        const stats = await salesService.getTodayStats();
        res.json({
            success: true,
            data: stats,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch stats',
        });
    }
});

// Get sale by ID
router.get('/:id', authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const sale = await salesService.getSaleById(id);

        if (!sale) {
            return res.status(404).json({
                success: false,
                message: 'Sale not found',
            });
        }

        res.json({
            success: true,
            data: sale,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch sale',
        });
    }
});

// Reprint receipt
router.post('/:id/reprint', authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const sale = await prisma.sale.findUnique({
            where: { id },
            include: {
                items: {
                    include: { product: true },
                },
                user: {
                    select: { fullName: true, email: true },
                },
            },
        });

        if (!sale) {
            return res.status(404).json({ success: false, message: 'Sale not found' });
        }

        const printer = new ReceiptPrinterService();
        const receiptData = {
            receiptNumber: sale.receiptNumber,
            date: sale.createdAt,
            cashierName: sale.user?.fullName || 'Cashier',
            items: sale.items.map(item => ({
                name: item.product?.name || 'Unknown Product',
                quantity: item.quantity,
                unitPrice: Number(item.unitPrice),
                totalPrice: Number(item.totalPrice),
            })),
            subtotal: Number(sale.subtotal),
            taxAmount: Number(sale.taxAmount),
            totalAmount: Number(sale.totalAmount),
            paymentMethod: sale.paymentMethod || 'CASH',
            amountTendered: Number(sale.amountTendered || 0),
            changeGiven: Number(sale.changeGiven || 0),
        };

        await printer.printReceipt(receiptData);

        res.json({ success: true, message: 'Receipt reprinted successfully' });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to reprint receipt',
        });
    }
});

export default router;
