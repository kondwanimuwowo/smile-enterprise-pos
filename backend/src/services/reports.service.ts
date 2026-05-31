import { prisma } from '../lib/prisma';

// Helper function to convert Prisma Decimal to number
const toNumber = (value: any): number => {
    if (value === null || value === undefined) return 0;
    if (typeof value === 'number') return value;
    // Handle Prisma Decimal
    if (value && typeof value.toNumber === 'function') {
        return value.toNumber();
    }
    return Number(value);
};

export class ReportsService {
    private async getTaxConfig() {
        const settings = await prisma.systemSetting.findFirst();
        const vatEnabled = settings?.vatEnabled ?? false;
        const taxRate = settings?.taxRate ? Number(settings.taxRate) / 100 : 0.16;
        return { vatEnabled, taxRate };
    }

    // Sales Report with date range
    async getSalesReport(startDate: Date, endDate: Date) {
        const { vatEnabled, taxRate } = await this.getTaxConfig();
        const sales = await prisma.sale.findMany({
            where: {
                createdAt: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: {
                user: {
                    select: {
                        fullName: true,
                        email: true
                    }
                },
                items: {
                    include: {
                        product: {
                            select: {
                                name: true,
                                barcode: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        const totalSales = sales.reduce((sum: number, sale) => sum + toNumber(sale.totalAmount), 0);
        const totalTransactions = sales.length;

        // Calculate VAT
        const totalVAT = vatEnabled ? totalSales * (taxRate / (1 + taxRate)) : 0;
        const netSales = totalSales - totalVAT;

        // Group by payment method
        const paymentMethodBreakdown = sales.reduce((acc: Record<string, number>, sale) => {
            const method = sale.paymentMethod || 'CASH';
            acc[method] = (acc[method] || 0) + toNumber(sale.totalAmount);
            return acc;
        }, {} as Record<string, number>);

        return {
            sales,
            summary: {
                totalSales,
                netSales,
                totalVAT,
                totalTransactions,
                averageTransaction: totalTransactions > 0 ? totalSales / totalTransactions : 0,
                paymentMethodBreakdown
            }
        };
    }

    // Inventory Report
    async getInventoryReport() {
        const products = await prisma.product.findMany({
            where: {
                isActive: true
            },
            include: {
                category: true
            },
            orderBy: {
                name: 'asc'
            }
        });

        const totalProducts = products.length;
        const totalValue = products.reduce((sum: number, p) => sum + (toNumber(p.unitPrice) * p.quantity), 0);
        const totalCost = products.reduce((sum: number, p) => sum + (toNumber(p.costPrice) * p.quantity), 0);

        // Handle potentially null minStockLevel
        const lowStockProducts = products.filter(p =>
            p.minStockLevel !== null && p.quantity <= p.minStockLevel
        );
        const outOfStock = products.filter(p => p.quantity === 0);

        // Group by category
        const categoryBreakdown = products.reduce((acc: Record<string, { count: number; value: number; quantity: number }>, product) => {
            const categoryName = product.category?.name || 'Uncategorized';
            if (!acc[categoryName]) {
                acc[categoryName] = {
                    count: 0,
                    value: 0,
                    quantity: 0
                };
            }
            acc[categoryName].count++;
            acc[categoryName].value += toNumber(product.unitPrice) * product.quantity;
            acc[categoryName].quantity += product.quantity;
            return acc;
        }, {});

        return {
            products,
            summary: {
                totalProducts,
                totalValue,
                totalCost,
                potentialProfit: totalValue - totalCost,
                lowStockCount: lowStockProducts.length,
                outOfStockCount: outOfStock.length,
                categoryBreakdown
            },
            alerts: {
                lowStock: lowStockProducts,
                outOfStock
            }
        };
    }

    // Financial Summary
    async getFinancialSummary(startDate: Date, endDate: Date) {
        const { vatEnabled, taxRate } = await this.getTaxConfig();
        const sales = await prisma.sale.findMany({
            where: {
                createdAt: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: {
                items: {
                    include: {
                        product: {
                            select: {
                                costPrice: true
                            }
                        }
                    }
                }
            }
        });

        const totalRevenue = sales.reduce((sum: number, sale) => sum + toNumber(sale.totalAmount), 0);

        // Calculate total cost of goods sold
        const totalCost = sales.reduce((sum: number, sale) => {
            const saleCost = sale.items.reduce((itemSum: number, item) => {
                const costPrice = item.product ? toNumber(item.product.costPrice) : 0;
                return itemSum + (costPrice * item.quantity);
            }, 0);
            return sum + saleCost;
        }, 0);

        const grossProfit = totalRevenue - totalCost;

        const totalVAT = vatEnabled ? totalRevenue * (taxRate / (1 + taxRate)) : 0;
        const netRevenue = totalRevenue - totalVAT;

        return {
            revenue: {
                gross: totalRevenue,
                net: netRevenue,
                vat: totalVAT,
                vatRate: taxRate * 100
            },
            costs: {
                cogs: totalCost
            },
            profit: {
                gross: grossProfit,
                margin: totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0
            },
            period: {
                startDate,
                endDate,
                days: Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
            }
        };
    }

    // Daily Summary
    async getDailySummary(date: Date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const sales = await prisma.sale.findMany({
            where: {
                createdAt: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            },
            include: {
                items: true,
                user: {
                    select: {
                        fullName: true
                    }
                }
            }
        });

        const totalSales = sales.reduce((sum: number, sale) => sum + toNumber(sale.totalAmount), 0);
        const totalTransactions = sales.length;
        const totalItems = sales.reduce((sum: number, sale) => {
            return sum + sale.items.reduce((itemSum: number, item) => itemSum + item.quantity, 0);
        }, 0);

        // Group by hour
        const hourlyBreakdown = sales.reduce((acc: Record<number, number>, sale) => {
            const hour = new Date(sale.createdAt).getHours();
            acc[hour] = (acc[hour] || 0) + toNumber(sale.totalAmount);
            return acc;
        }, {});

        return {
            date,
            summary: {
                totalSales,
                totalTransactions,
                totalItems,
                averageTransaction: totalTransactions > 0 ? totalSales / totalTransactions : 0
            },
            hourlyBreakdown,
            transactions: sales
        };
    }
}

export const reportsService = new ReportsService();
