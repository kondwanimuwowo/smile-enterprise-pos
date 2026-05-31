import { Router } from 'express';
import { reportsService } from '../services/reports.service';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

// Get sales report (admin only)
router.get('/sales', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date and end date are required'
            });
        }

        const start = new Date(startDate as string);
        const end = new Date(endDate as string);
        end.setHours(23, 59, 59, 999);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid date format'
            });
        }

        const report = await reportsService.getSalesReport(start, end);

        res.json({
            success: true,
            data: report
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate sales report',
        });
    }
});

// Get inventory report
router.get('/inventory', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const report = await reportsService.getInventoryReport();

        res.json({
            success: true,
            data: report
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate inventory report',
        });
    }
});

// Get financial summary
router.get('/financial', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date and end date are required'
            });
        }

        const start = new Date(startDate as string);
        const end = new Date(endDate as string);
        end.setHours(23, 59, 59, 999);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid date format'
            });
        }

        const report = await reportsService.getFinancialSummary(start, end);

        res.json({
            success: true,
            data: report
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate financial summary',
        });
    }
});

// Get daily summary
router.get('/daily-summary', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const { date } = req.query;

        const targetDate = date ? new Date(date as string) : new Date();

        if (isNaN(targetDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid date format'
            });
        }

        const report = await reportsService.getDailySummary(targetDate);

        res.json({
            success: true,
            data: report
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate daily summary',
        });
    }
});

export default router;
