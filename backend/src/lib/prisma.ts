import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
    log: [
        { level: 'error', emit: 'stdout' },
        { level: 'warn', emit: 'stdout' },
    ],
});

async function disconnect() {
    try {
        await prisma.$disconnect();
    } catch (err) {
        console.error('[prisma] disconnect error:', err);
    }
}

process.on('beforeExit', disconnect);
// SIGTERM / SIGINT handlers are registered in server.ts so the HTTP server
// closes first, then the DB connection.
