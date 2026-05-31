import { PrismaClient } from '@prisma/client';
import { Prisma } from '@prisma/client';

const prisma = new PrismaClient();

export class SettingsService {
    async getSettings() {
        let settings = await prisma.systemSetting.findFirst();

        if (!settings) {
            // Create default settings if none exist
            settings = await prisma.systemSetting.create({
                data: {
                    storeName: 'Smile Enterprise',
                    storeId: 'SM-LUSAKA-01',
                    taxRate: 16.0,
                    vatEnabled: false,
                    currency: 'ZMW',
                    timezone: 'Africa/Lusaka'
                }
            });
        }

        return settings;
    }

    async updateSettings(data: Prisma.SystemSettingUpdateInput) {
        const existing = await this.getSettings();
        return prisma.systemSetting.update({
            where: { id: existing.id },
            data
        });
    }
}
