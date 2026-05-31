import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/format';
import { format } from 'date-fns';
import { Search, Download, Filter, Printer } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import toast from 'react-hot-toast';
import { Modal } from '../../components/ui/Modal';

interface SaleItem {
    id: string;
    productName?: string;
    product?: { name?: string; barcode?: string };
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

interface Sale {
    id: string;
    receiptNumber: string;
    totalAmount: number;
    paymentMethod: string;
    createdAt: string;
    user: {
        fullName: string;
    };
    items?: SaleItem[];
}

export const SalesPage: React.FC = () => {
    const [sales, setSales] = useState<Sale[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchSales();
    }, [startDate, endDate]);

    const fetchSales = async () => {
        setIsLoading(true);
        try {
            let url = '/sales?';
            if (startDate) url += `startDate=${startDate}&`;
            if (endDate) url += `endDate=${endDate}&`;

            const response = await api.get(url);
            setSales(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch sales:', error);
            toast.error('Failed to load sales history');
        } finally {
            setIsLoading(false);
        }
    };

    const filteredSales = sales.filter(sale =>
        sale.receiptNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sale.user?.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleExport = () => {
        toast.success('Exporting sales history...');
        // Mock export
        const csvContent = "data:text/csv;charset=utf-8,"
            + "Receipt #,Date,Cashier,Payment,Amount\n"
            + filteredSales.map(s => `${s.receiptNumber},${format(new Date(s.createdAt), 'yyyy-MM-dd')},${s.user.fullName},${s.paymentMethod},${s.totalAmount}`).join("\n");
        const encodedUri = encodeURI(csvContent);
        window.open(encodedUri);
    };

    const handleReprint = async (id: string) => {
        try {
            await api.post(`/sales/${id}/reprint`);
            toast.success('Receipt reprinted');
        } catch (error: any) {
            const msg = error.response?.data?.message || 'Failed to reprint';
            toast.error(msg);
        }
    };

    const openSaleModal = (sale: Sale) => {
        setSelectedSale(sale);
        setIsModalOpen(true);
    };

    const closeSaleModal = () => {
        setIsModalOpen(false);
        setSelectedSale(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <h2 className="text-2xl font-bold text-gray-800">Sales History</h2>
                <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                    <div className="relative flex-1 min-w-[200px] lg:w-64">
                        <Input
                            icon={<Search className="w-4 h-4" />}
                            placeholder="Search receipts or cashiers..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <Input
                            type="date"
                            className="w-40"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                        <span className="self-center text-gray-400">to</span>
                        <Input
                            type="date"
                            className="w-40"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                    <Button variant="outline" onClick={handleExport}>
                        <Download className="w-4 h-4 mr-2" />
                        Export
                    </Button>
                </div>
            </div>

            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Receipt #</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Cashier</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Payment</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-brand-600"></div>
                                            Loading sales history...
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredSales.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <Filter className="w-12 h-12 text-gray-200" />
                                            <p className="text-gray-500 font-medium">No sales found matching your criteria.</p>
                                            <Button variant="ghost" size="sm" onClick={() => {
                                                setSearchQuery('');
                                                setStartDate('');
                                                setEndDate('');
                                            }}>Clear Filters</Button>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredSales.map((sale) => (
                                    <tr
                                        key={sale.id}
                                        className="hover:bg-gray-50/50 transition-colors cursor-pointer group"
                                        onClick={() => openSaleModal(sale)}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-brand-600 group-hover:text-brand-700 transition-colors">
                                            {sale.receiptNumber}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 italic">
                                            {format(new Date(sale.createdAt), 'MMM d, yyyy HH:mm')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                            {sale.user?.fullName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <Badge variant="outline" className="uppercase text-[10px] tracking-widest font-bold">
                                                {sale.paymentMethod?.replace('_', ' ') || 'CASH'}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-black text-gray-900">
                                            {formatCurrency(sale.totalAmount)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right flex items-center gap-2 justify-end">
                                            <Badge variant="success">Completed</Badge>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={(e) => { e.stopPropagation(); handleReprint(sale.id); }}
                                                className="flex items-center gap-1"
                                            >
                                                <Printer className="w-4 h-4" />
                                                Reprint
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal isOpen={isModalOpen} onClose={closeSaleModal} title="Receipt Details">
                {selectedSale ? (
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                            <span className="font-semibold">Receipt #</span>
                            <span className="font-mono text-brand-700">{selectedSale.receiptNumber}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="font-semibold">Date</span>
                            <span>{format(new Date(selectedSale.createdAt), 'PPP p')}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="font-semibold">Cashier</span>
                            <span>{selectedSale.user?.fullName}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="font-semibold">Payment</span>
                            <span>{selectedSale.paymentMethod?.replace('_', ' ') || 'CASH'}</span>
                        </div>
                        <div className="border-t pt-3">
                            <h4 className="font-semibold text-gray-800 mb-2">Items</h4>
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                                {(selectedSale.items || []).map((item) => {
                                    const name = item.product?.name || item.productName || 'Product';
                                    return (
                                        <div key={item.id} className="flex justify-between text-gray-700">
                                            <span className="flex-1 truncate">{name}</span>
                                            <span className="w-24 text-right">{item.quantity} × {formatCurrency(item.unitPrice)}</span>
                                            <span className="w-24 text-right font-semibold">{formatCurrency(item.totalPrice)}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="border-t pt-3 flex justify-between font-bold text-gray-900">
                            <span>Total</span>
                            <span>{formatCurrency(selectedSale.totalAmount)}</span>
                        </div>
                        <div className="pt-2 flex justify-end">
                            <Button variant="outline" onClick={() => { handleReprint(selectedSale.id); }}>
                                <Printer className="w-4 h-4 mr-2" />
                                Reprint
                            </Button>
                        </div>
                    </div>
                ) : (
                    <p className="text-sm text-gray-500">No sale selected.</p>
                )}
            </Modal>
        </div>
    );
};
