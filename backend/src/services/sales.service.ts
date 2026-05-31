import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { generateReceiptNumber } from '../utils/receiptGenerator';
import { ReceiptPrinterService } from '../hardware/printer.service';

export interface CreateSaleItem {
    productId: string;
    quantity: number;
    unitPrice: number; // kept in DTO for compatibility but ignored server-side
}

export interface CreateSaleData {
    items: CreateSaleItem[];
    paymentMethod: 'CASH' | 'CARD' | 'MOBILE_MONEY' | 'BANK_TRANSFER';
    amountTendered: number;
    notes?: string;
    userId: string;
}

export class SalesService {
    private printerService = new ReceiptPrinterService();

    private async getTaxConfig(tx: Prisma.TransactionClient | typeof prisma) {
        const settings = await tx.systemSetting.findFirst();
        const vatEnabled = settings?.vatEnabled ?? false;
        const taxRate = settings?.taxRate ? Number(settings.taxRate) / 100 : 0.16;
        return { vatEnabled, taxRate };
    }

    async createSale(data: CreateSaleData) {
        return await prisma.$transaction(async (tx) => {
            const { vatEnabled, taxRate } = await this.getTaxConfig(tx);

            // Calculate totals
            let subtotal = 0;

            // Validate products and check stock
            for (const item of data.items) {
                const product = await tx.product.findUnique({
                    where: { id: item.productId },
                    select: { quantity: true, name: true, unitPrice: true }
                });

                if (!product) {
                    throw new Error(`Product not found: ${item.productId}`);
                }

                if (product.quantity < item.quantity) {
                    throw new Error(`Insufficient stock for ${product.name}. Available: ${product.quantity}`);
                }

                const unitPrice = Number(product.unitPrice);
                subtotal += unitPrice * item.quantity;
            }

            const taxAmount = vatEnabled ? subtotal * taxRate : 0;
            const totalAmount = subtotal + taxAmount;
            const changeGiven = data.amountTendered - totalAmount;

            if (changeGiven < 0) {
                throw new Error('Insufficient amount tendered');
            }

            // Generate receipt number
            const receiptNumber = await generateReceiptNumber();

            // Create sale
            const sale = await tx.sale.create({
                data: {
                    receiptNumber,
                    userId: data.userId,
                    subtotal,
                    taxAmount,
                    totalAmount,
                    paymentMethod: data.paymentMethod,
                    amountTendered: data.amountTendered,
                    changeGiven,
                    status: 'COMPLETED',
                    notes: data.notes,
                },
            });

            // Create sale items and update stock
            for (const item of data.items) {
                const product = await tx.product.findUnique({
                    where: { id: item.productId },
                    select: { unitPrice: true, quantity: true, name: true }
                });

                if (!product) continue;
                const unitPrice = Number(product.unitPrice);

                // Create sale item
                await tx.saleItem.create({
                    data: {
                        saleId: sale.id,
                        productId: item.productId,
                        quantity: item.quantity,
                        unitPrice,
                        totalPrice: unitPrice * item.quantity,
                    },
                });

                // Update product stock
                // Atomic decrement: only update if enough stock remains
                const updated = await tx.product.updateMany({
                    where: {
                        id: item.productId,
                        quantity: { gte: item.quantity },
                    },
                    data: {
                        quantity: { decrement: item.quantity },
                    },
                });

                if (updated.count === 0) {
                    throw new Error(`Stock changed during sale for ${product.name}. Please retry.`);
                }

                // Record stock movement
                await tx.stockMovement.create({
                    data: {
                        productId: item.productId,
                        movementType: 'SALE',
                        quantityChange: -item.quantity,
                        previousQuantity: product.quantity,
                        newQuantity: product.quantity - item.quantity,
                        referenceId: sale.id,
                        userId: data.userId,
                    },
                });
            }

            // Get full sale details for receipt
            const fullSale = await tx.sale.findUnique({
                where: { id: sale.id },
                include: {
                    items: {
                        include: {
                            product: true,
                        },
                    },
                    user: {
                        select: {
                            fullName: true,
                            email: true,
                        },
                    },
                },
            });

            // Print receipt
            if (fullSale) {
                const receiptData = {
                    receiptNumber: fullSale.receiptNumber,
                    date: fullSale.createdAt,
                    cashierName: fullSale.user.fullName,
                    items: fullSale.items.map(item => ({
                        name: item.product?.name || 'Unknown Product',
                        quantity: item.quantity,
                        unitPrice: Number(item.unitPrice),
                        totalPrice: Number(item.totalPrice),
                    })),
                    subtotal: Number(fullSale.subtotal),
                    taxAmount: Number(fullSale.taxAmount),
                    totalAmount: Number(fullSale.totalAmount),
                    paymentMethod: fullSale.paymentMethod || 'CASH',
                    amountTendered: Number(fullSale.amountTendered),
                    changeGiven: Number(fullSale.changeGiven),
                };

                // Print in background (don't await)
                this.printerService.printReceipt(receiptData).catch(console.error);
            }

            return fullSale;
        });

    }

    async getSales(params: {
        page?: number;
        limit?: number;
        startDate?: string;
        endDate?: string;
        userId?: string;
    }) {
        const { page = 1, limit = 20, startDate, endDate, userId } = params;
        const skip = (page - 1) * limit;

        const where: Prisma.SaleWhereInput = {};

        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) where.createdAt.gte = new Date(startDate);
            if (endDate) where.createdAt.lte = new Date(endDate);
        }

        if (userId) {
            where.userId = userId;
        }

        const [sales, total] = await Promise.all([
            prisma.sale.findMany({
                where,
                include: {
                    items: {
                        include: {
                            product: {
                                select: {
                                    name: true,
                                    barcode: true,
                                },
                            },
                        },
                    },
                    user: {
                        select: {
                            fullName: true,
                            email: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.sale.count({ where }),
        ]);

        return {
            sales,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }

    async getSaleById(id: string) {
        return await prisma.sale.findUnique({
            where: { id },
            include: {
                items: {
                    include: {
                        product: true,
                    },
                },
                user: true,
            },
        });
    }

    async getTodayStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const [todaySales, monthlyRevenue] = await Promise.all([
            prisma.sale.aggregate({
                where: {
                    createdAt: {
                        gte: today,
                        lt: tomorrow,
                    },
                },
                _sum: {
                    totalAmount: true,
                },
            }),
            prisma.sale.aggregate({
                where: {
                    createdAt: {
                        gte: new Date(today.getFullYear(), today.getMonth(), 1),
                    },
                },
                _sum: {
                    totalAmount: true,
                },
            }),
        ]);

        const toNumber = (val: any) => {
            if (!val) return 0;
            if (typeof val === 'number') return val;
            if (typeof val.toNumber === 'function') return val.toNumber();
            return Number(val);
        };

        return {
            todaySales: toNumber(todaySales._sum.totalAmount),
            monthlyRevenue: toNumber(monthlyRevenue._sum.totalAmount),
        };
    }
}
