import { PrismaClient } from '@prisma/client';
import { prisma } from '../lib/prisma';

export async function generateReceiptNumber(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    for (let attempt = 0; attempt < 5; attempt++) {
        const count = await prisma.sale.count({
            where: {
                createdAt: {
                    gte: startOfDay,
                },
            },
        });

        const sequence = String(count + 1 + attempt).padStart(4, '0');
        const candidate = `SM-${year}${month}-${sequence}`;

        const existing = await prisma.sale.findUnique({
            where: { receiptNumber: candidate },
            select: { id: true },
        });

        if (!existing) {
            return candidate;
        }
    }

    // Fallback with timestamp if collisions persist
    return `SM-${year}${month}-${Date.now()}`;
}
