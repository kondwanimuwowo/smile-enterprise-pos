import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import { updateSettingsSchema } from '../schemas/settings.schema';

const router = Router();

// Allow any authenticated user to read settings; restrict updates to admins.
router.get('/', authenticate, getSettings);
router.put('/', authenticate, authorize('ADMIN'), validate(updateSettingsSchema), updateSettings);

export default router;
