import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { prisma } from './lib/prisma';

// Import routes
import authRoutes from './routes/auth.routes';
import productRoutes from './routes/product.routes';
import salesRoutes from './routes/sales.routes';
import reportsRoutes from './routes/reports.routes';
import userRoutes from './routes/user.routes';
import settingsRoutes from './routes/settings.routes';
import hardwareRoutes from './routes/hardware.routes';
import categoryRoutes from './routes/category.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('short'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/hardware', hardwareRoutes);
app.use('/api/categories', categoryRoutes);

// Health check
app.get('/api/health', (_req, res) => {
    res.json({
        status: 'healthy',
        service: 'Smile Enterprise Inventory API',
        timestamp: new Date().toISOString()
    });
});

// 404 handler
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handling middleware
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[server] unhandled error:', err.stack ?? err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Global error handlers to prevent silent crashes
process.on('uncaughtException', (err) => {
    console.error('[server] UNCAUGHT EXCEPTION:', err);
});

process.on('unhandledRejection', (reason) => {
    console.error('[server] UNHANDLED REJECTION:', reason);
});

// Start server
const server = app.listen(PORT, () => {
    console.log(`
  ============================================
   Smile Enterprise Inventory System (Zambia)
   Server running on: http://localhost:${PORT}
  ============================================
  `);
});

server.on('error', (err) => {
    console.error('[server] error:', err);
});

// Graceful shutdown — close HTTP server first, then DB connection
async function shutdown(signal: string) {
    console.log(`[server] ${signal} received — shutting down gracefully`);
    server.close(async () => {
        await prisma.$disconnect();
        console.log('[server] shutdown complete');
        process.exit(0);
    });

    // Force-exit if shutdown takes longer than 10 s
    setTimeout(() => {
        console.error('[server] forced shutdown after timeout');
        process.exit(1);
    }, 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Keep process alive in Electron (prevents immediate exit in some environments)
process.stdin.resume();
