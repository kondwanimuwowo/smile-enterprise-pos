import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Calendar, Download, TrendingUp, DollarSign, Package, BarChart3 } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/format';
import { format, subDays } from 'date-fns';
import { useSettingsStore } from '../../store/settingsStore';

export const ReportsPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'sales' | 'inventory' | 'financial'>('sales');
    const [startDate, setStartDate] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
    const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [dailyDate, setDailyDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [salesReport, setSalesReport] = useState<any>(null);
    const [inventoryReport, setInventoryReport] = useState<any>(null);
    const [financialReport, setFinancialReport] = useState<any>(null);
    const [dailySummary, setDailySummary] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { vatEnabled, taxRate, fetchSettings } = useSettingsStore();

    useEffect(() => {
        const run = async () => {
            await fetchSettings();
            fetchReports();
        };
        run();
    }, [startDate, endDate, dailyDate]);

    const fetchReports = async () => {
        setIsLoading(true);
        try {
            const [sales, inventory, financial, daily] = await Promise.all([
                api.get(`/reports/sales?startDate=${startDate}&endDate=${endDate}`),
                api.get('/reports/inventory'),
                api.get(`/reports/financial?startDate=${startDate}&endDate=${endDate}`),
                api.get(`/reports/daily-summary?date=${dailyDate}`)
            ]);

            setSalesReport(sales.data.data);
            setInventoryReport(inventory.data.data);
            setFinancialReport(financial.data.data);
            setDailySummary(daily.data.data);
        } catch (error) {
            console.error('Failed to fetch reports:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const dailyTransactions = dailySummary?.transactions || [];
    const dailyTotals = dailyTransactions.reduce(
        (acc: any, sale: any) => {
            const gross = Number(sale.totalAmount) || 0;
            const fallbackVat = gross * (taxRate / (1 + taxRate));
            const vat = vatEnabled ? (Number(sale.taxAmount) || fallbackVat) : 0;
            const net = gross - vat;
            const items = (sale.items || []).reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);

            acc.gross += gross;
            acc.vat += vat;
            acc.net += net;
            acc.items += items;
            acc.transactions += 1;
            return acc;
        },
        { gross: 0, vat: 0, net: 0, items: 0, transactions: 0 }
    );

    const exportToCSV = () => {
        // Simple CSV export functionality
        let csvContent = '';

        if (activeTab === 'sales' && salesReport) {
            csvContent = 'Receipt Number,Date,Cashier,Payment Method,Amount\n';
            salesReport.sales.forEach((sale: any) => {
                csvContent += `${sale.receiptNumber},${format(new Date(sale.createdAt), 'yyyy-MM-dd HH:mm')},${sale.user.fullName},${sale.paymentMethod},${sale.totalAmount}\n`;
            });
        }

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeTab}-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
        a.click();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Reports & Analytics</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        VAT: {vatEnabled ? `${(taxRate * 100).toFixed(2)}% enabled` : 'Disabled'}
                    </p>
                </div>
                <Button variant="outline" onClick={exportToCSV}>
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                </Button>
            </div>

            {/* Date Range Selector */}
            <Card className="p-4">
                <div className="flex flex-col sm:flex-row gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                        <Input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                        <Input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                    <Button onClick={fetchReports}>
                        <Calendar className="w-4 h-4 mr-2" />
                        Update
                    </Button>
                </div>
            </Card>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-300">
                <button
                    onClick={() => setActiveTab('sales')}
                    className={`px-4 py-2 font-medium transition-colors ${activeTab === 'sales'
                        ? 'text-brand-600 border-b-2 border-brand-600'
                        : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    Sales Report
                </button>
                <button
                    onClick={() => setActiveTab('inventory')}
                    className={`px-4 py-2 font-medium transition-colors ${activeTab === 'inventory'
                        ? 'text-brand-600 border-b-2 border-brand-600'
                        : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    Inventory Report
                </button>
                <button
                    onClick={() => setActiveTab('financial')}
                    className={`px-4 py-2 font-medium transition-colors ${activeTab === 'financial'
                        ? 'text-brand-600 border-b-2 border-brand-600'
                        : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    Financial Summary
                </button>
            </div>

            {/* Sales Report Tab */}
            {activeTab === 'sales' && salesReport && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Total Sales</p>
                                    <h3 className="text-2xl font-bold text-gray-900">
                                        {formatCurrency(salesReport.summary.totalSales)}
                                    </h3>
                                </div>
                                <div className="p-3 bg-emerald-100 rounded-lg">
                                    <DollarSign className="w-6 h-6 text-emerald-600" />
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Transactions</p>
                                    <h3 className="text-2xl font-bold text-gray-900">
                                        {salesReport.summary.totalTransactions}
                                    </h3>
                                </div>
                                <div className="p-3 bg-blue-100 rounded-lg">
                                    <BarChart3 className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">VAT Collected</p>
                                    <h3 className="text-2xl font-bold text-gray-900">
                                        {vatEnabled ? formatCurrency(salesReport.summary.totalVAT) : '0.00'}
                                    </h3>
                                </div>
                                <div className="p-3 bg-purple-100 rounded-lg">
                                    <TrendingUp className="w-6 h-6 text-purple-600" />
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Avg Transaction</p>
                                    <h3 className="text-2xl font-bold text-gray-900">
                                        {formatCurrency(salesReport.summary.averageTransaction)}
                                    </h3>
                                </div>
                                <div className="p-3 bg-amber-100 rounded-lg">
                                    <DollarSign className="w-6 h-6 text-amber-600" />
                                </div>
                            </div>
                        </Card>
                    </div>

                    <Card className="p-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">Payment Method Breakdown</h3>
                        <div className="space-y-3">
                            {Object.entries(salesReport.summary.paymentMethodBreakdown).map(([method, amount]: [string, any]) => (
                                <div key={method} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <span className="font-medium text-gray-700 capitalize">{method.replace('_', ' ')}</span>
                                    <span className="font-bold text-gray-900">{formatCurrency(amount)}</span>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="p-6">
                        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">Daily Sales Reconciliation</h3>
                                <p className="text-sm text-gray-500">Use this for end-of-day totals and till reconciliation.</p>
                            </div>
                            <div className="w-full sm:w-56">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Report Date</label>
                                <Input
                                    type="date"
                                    value={dailyDate}
                                    onChange={(e) => setDailyDate(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto border border-gray-200 rounded-xl">
                            <table className="w-full min-w-[820px]">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Receipt</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Time</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Cashier</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Payment</th>
                                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Items</th>
                                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">VAT</th>
                                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Net</th>
                                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Gross</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {dailyTransactions.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="px-4 py-6 text-center text-sm text-gray-500">
                                                No transactions for this date.
                                            </td>
                                        </tr>
                                    ) : (
                                        dailyTransactions.map((sale: any) => {
                                            const gross = Number(sale.totalAmount) || 0;
                                            const fallbackVat = gross * (taxRate / (1 + taxRate));
                                            const vat = vatEnabled ? (Number(sale.taxAmount) || fallbackVat) : 0;
                                            const net = gross - vat;
                                            const items = (sale.items || []).reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);

                                            return (
                                                <tr key={sale.id} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{sale.receiptNumber}</td>
                                                    <td className="px-4 py-3 text-sm text-gray-600">
                                                        {format(new Date(sale.createdAt), 'HH:mm')}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-600">{sale.user?.fullName || 'N/A'}</td>
                                                    <td className="px-4 py-3 text-sm text-gray-600">{(sale.paymentMethod || 'cash').toUpperCase()}</td>
                                                    <td className="px-4 py-3 text-sm text-right text-gray-700">{items}</td>
                                                    <td className="px-4 py-3 text-sm text-right text-gray-700">{formatCurrency(vat)}</td>
                                                    <td className="px-4 py-3 text-sm text-right text-gray-700">{formatCurrency(net)}</td>
                                                    <td className="px-4 py-3 text-sm text-right font-semibold text-gray-900">{formatCurrency(gross)}</td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                                <tfoot className="bg-gray-50 border-t-2 border-gray-300">
                                    <tr>
                                        <td colSpan={4} className="px-4 py-3 text-sm font-bold text-gray-900">Totals</td>
                                        <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">{dailyTotals.items}</td>
                                        <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">{formatCurrency(dailyTotals.vat)}</td>
                                        <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">{formatCurrency(dailyTotals.net)}</td>
                                        <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">{formatCurrency(dailyTotals.gross)}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                        <p className="text-xs text-gray-500 mt-3">
                            Transactions: {dailyTotals.transactions} | Date: {dailyDate}
                        </p>
                    </Card>
                </div>
            )}

            {/* Inventory Report Tab */}
            {activeTab === 'inventory' && inventoryReport && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Total Products</p>
                                    <h3 className="text-2xl font-bold text-gray-900">
                                        {inventoryReport.summary.totalProducts}
                                    </h3>
                                </div>
                                <div className="p-3 bg-blue-100 rounded-lg">
                                    <Package className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Total Value</p>
                                    <h3 className="text-2xl font-bold text-gray-900">
                                        {formatCurrency(inventoryReport.summary.totalValue)}
                                    </h3>
                                </div>
                                <div className="p-3 bg-emerald-100 rounded-lg">
                                    <DollarSign className="w-6 h-6 text-emerald-600" />
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Low Stock Items</p>
                                    <h3 className="text-2xl font-bold text-amber-600">
                                        {inventoryReport.summary.lowStockCount}
                                    </h3>
                                </div>
                                <div className="p-3 bg-amber-100 rounded-lg">
                                    <Package className="w-6 h-6 text-amber-600" />
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Out of Stock</p>
                                    <h3 className="text-2xl font-bold text-red-600">
                                        {inventoryReport.summary.outOfStockCount}
                                    </h3>
                                </div>
                                <div className="p-3 bg-red-100 rounded-lg">
                                    <Package className="w-6 h-6 text-red-600" />
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            )}

            {/* Financial Summary Tab */}
            {activeTab === 'financial' && financialReport && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card className="p-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Gross Revenue</p>
                                <h3 className="text-2xl font-bold text-gray-900">
                                    {formatCurrency(financialReport.revenue.gross)}
                                </h3>
                                <p className="text-xs text-gray-500 mt-2">
                                    VAT ({(taxRate * 100).toFixed(2)}%): {vatEnabled ? formatCurrency(financialReport.revenue.vat) : '0.00'}
                                </p>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Cost of Goods Sold</p>
                                <h3 className="text-2xl font-bold text-gray-900">
                                    {formatCurrency(financialReport.costs.cogs)}
                                </h3>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Gross Profit</p>
                                <h3 className="text-2xl font-bold text-emerald-600">
                                    {formatCurrency(financialReport.profit.gross)}
                                </h3>
                                <p className="text-xs text-gray-500 mt-2">
                                    Margin: {financialReport.profit.margin.toFixed(2)}%
                                </p>
                            </div>
                        </Card>
                    </div>

                    <Card className="p-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">ZRA VAT Information</h3>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                            <p className="text-sm text-gray-700">
                                <span className="font-semibold">VAT Rate:</span> {vatEnabled ? `${(taxRate * 100).toFixed(2)}%` : 'Disabled'}
                            </p>
                            <p className="text-sm text-gray-700">
                                <span className="font-semibold">Total VAT Collected:</span> {vatEnabled ? formatCurrency(financialReport.revenue.vat) : '0.00'}
                            </p>
                            <p className="text-sm text-gray-700">
                                <span className="font-semibold">Net Revenue (excl. VAT):</span> {formatCurrency(financialReport.revenue.net)}
                            </p>
                            <p className="text-xs text-gray-500 mt-3">
                                This report is compliant with Zambia Revenue Authority (ZRA) requirements.
                            </p>
                        </div>
                    </Card>
                </div>
            )}

            {isLoading && (
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
                </div>
            )}
        </div>
    );
};
