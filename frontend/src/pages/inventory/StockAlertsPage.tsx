import React, { useState, useEffect } from 'react';
import { AlertTriangle, Package, TrendingDown } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import api from '../../services/api';
import { formatCurrency } from '../../utils/format';

interface Product {
    id: string;
    name: string;
    barcode: string;
    quantity: number;
    minStockLevel: number;
    unitPrice: number;
    category?: {
        name: string;
    };
}

export const StockAlertsPage: React.FC = () => {
    const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchLowStockProducts();
    }, []);

    const fetchLowStockProducts = async () => {
        try {
            const response = await api.get('/products/low-stock');
            setLowStockProducts(response.data.data);
        } catch (error) {
            console.error('Failed to fetch low stock products:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getUrgencyLevel = (product: Product) => {
        const percentage = (product.quantity / product.minStockLevel) * 100;
        if (percentage === 0) return 'critical';
        if (percentage <= 50) return 'high';
        return 'medium';
    };

    const getUrgencyColor = (level: string) => {
        switch (level) {
            case 'critical':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'high':
                return 'bg-orange-100 text-orange-800 border-orange-200';
            default:
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Stock Alerts</h2>
                    <p className="text-gray-500 mt-1">Products below minimum stock level</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    <span className="font-bold text-amber-900">{lowStockProducts.length} Alerts</span>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-6 border border-red-200 bg-red-50/30">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Out of Stock</p>
                            <h3 className="text-2xl font-bold text-red-600">
                                {lowStockProducts.filter(p => p.quantity === 0).length}
                            </h3>
                        </div>
                        <div className="p-3 bg-red-100 rounded-lg">
                            <Package className="w-6 h-6 text-red-600" />
                        </div>
                    </div>
                </Card>

                <Card className="p-6 border border-orange-200 bg-orange-50/30">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Critical Level</p>
                            <h3 className="text-2xl font-bold text-orange-600">
                                {lowStockProducts.filter(p => p.quantity > 0 && p.quantity <= p.minStockLevel * 0.5).length}
                            </h3>
                        </div>
                        <div className="p-3 bg-orange-100 rounded-lg">
                            <TrendingDown className="w-6 h-6 text-orange-600" />
                        </div>
                    </div>
                </Card>

                <Card className="p-6 border border-yellow-200 bg-yellow-50/30">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Low Stock</p>
                            <h3 className="text-2xl font-bold text-yellow-600">
                                {lowStockProducts.filter(p => p.quantity > p.minStockLevel * 0.5 && p.quantity <= p.minStockLevel).length}
                            </h3>
                        </div>
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <AlertTriangle className="w-6 h-6 text-yellow-600" />
                        </div>
                    </div>
                </Card>
            </div>

            {/* Products List */}
            <Card className="overflow-hidden border-0 shadow-lg ring-1 ring-gray-200">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Urgency</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Current Stock</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Min Level</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 bg-white">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                        Loading stock alerts...
                                    </td>
                                </tr>
                            ) : lowStockProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <Package className="w-12 h-12 text-gray-300" />
                                            <p className="font-medium">No stock alerts</p>
                                            <p className="text-sm">All products are above minimum stock level</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                lowStockProducts.map((product) => {
                                    const urgency = getUrgencyLevel(product);
                                    return (
                                        <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getUrgencyColor(urgency)}`}>
                                                    <AlertTriangle className="w-3 h-3" />
                                                    {urgency.toUpperCase()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 flex-shrink-0 bg-brand-50 rounded-lg flex items-center justify-center text-brand-600 font-bold text-lg">
                                                        {product.name.charAt(0)}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                                        <div className="text-xs text-gray-500 font-mono">{product.barcode}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {product.category?.name || 'General'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <span className={`font-bold ${product.quantity === 0 ? 'text-red-600' : 'text-gray-900'}`}>
                                                    {product.quantity}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">
                                                {product.minStockLevel}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900">
                                                {formatCurrency(product.unitPrice)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <Button size="sm" variant="outline" className="text-brand-600 border-brand-300 hover:bg-brand-50">
                                                    Reorder
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};
