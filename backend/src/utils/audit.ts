import { prisma } from '../lib/prisma';

interface AuditOptions {
    userId?: string;
    action: string;
    entityType?: string;
    entityId?: string;
    oldValues?: object;
    newValues?: object;
    ipAddress?: string;
    userAgent?: string;
}

// Fire-and-forget — audit failures must never break the calling operation.
export function writeAuditLog(options: AuditOptions): void {
    prisma.auditLog.create({
        data: {
            userId: options.userId ?? null,
            action: options.action,
            entityType: options.entityType ?? null,
            entityId: options.entityId ?? null,
            oldValues: options.oldValues ? JSON.stringify(options.oldValues) : null,
            newValues: options.newValues ? JSON.stringify(options.newValues) : null,
            ipAddress: options.ipAddress ?? null,
            userAgent: options.userAgent ?? null,
        },
    }).catch(err => console.error('[audit] write failed:', err));
}
