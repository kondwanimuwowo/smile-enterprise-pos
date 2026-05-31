import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Stubbed hardware endpoints to avoid 404s
// NOTE: Hardware is not wired yet. Return 501 so the UI can show a proper warning.
router.post('/print-test', authenticate, async (_req, res) => {
    res.status(501).json({
        success: false,
        message: 'Receipt printer not configured. Connect hardware to enable test print.'
    });
});

router.post('/open-drawer', authenticate, async (_req, res) => {
    res.status(501).json({
        success: false,
        message: 'Cash drawer not configured. Connect hardware to enable drawer open.'
    });
});

export default router;
