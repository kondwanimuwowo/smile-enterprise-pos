import { Request, Response } from 'express';
import { SettingsService } from '../services/settings.service';
import { writeAuditLog } from '../utils/audit';

const settingsService = new SettingsService();

export const getSettings = async (req: Request, res: Response) => {
    try {
        const settings = await settingsService.getSettings();
        res.json({ success: true, data: settings });
    } catch (error) {
        console.error('Get settings error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch settings' });
    }
};

export const updateSettings = async (req: Request, res: Response) => {
    try {
        const before = await settingsService.getSettings();
        const settings = await settingsService.updateSettings(req.body);

        writeAuditLog({
            userId: req.user?.id,
            action: 'SETTINGS_UPDATED',
            entityType: 'SYSTEM_SETTING',
            oldValues: before ?? undefined,
            newValues: settings,
            ipAddress: req.ip,
        });

        res.json({ success: true, data: settings });
    } catch (error) {
        console.error('Update settings error:', error);
        res.status(500).json({ success: false, message: 'Failed to update settings' });
    }
};
