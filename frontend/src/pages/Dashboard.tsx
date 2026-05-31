import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
    Package,
    ShoppingCart,
    AlertTriangle,
    DollarSign,
    Users,
    BarChart3
} from 'lucide-react';
import api from '../services/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

interface DashboardStats {
    totalProducts: number;
    lowStockProducts: number;
    todaySales: number;
    monthlyRevenue: number;
}

export const Dashboard: React.FC = () => {
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentSales, setRecentSales] = useState<any[]>([]);
    const [lowStockItems, setLowStockItems] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            const [productsRes, lowStockRes, salesRes, lastSalesRes] = await Promise.all([
                api.get('/products?limit=1').catch(() => null),
                api.get('/products/low-stock').catch(() => null),
                api.get('/sales/today-stats').catch(() => null),
                api.get('/sales?limit=5').catch(() => null),
            ]);

            const totalProducts =
                productsRes?.data?.pagination?.total ?? productsRes?.data?.data?.length ?? 0;
            const lowStockProducts = lowStockRes?.data?.data?.length ?? 0;
            const lowStockList = lowStockRes?.data?.data ?? [];
            const todaySales = salesRes?.data?.data?.todaySales ?? 0;
            const monthlyRevenue = salesRes?.data?.data?.monthlyRevenue ?? 0;
            const recent = lastSalesRes?.data?.data ?? [];

            setStats({
                totalProducts,
                lowStockProducts,
                todaySales,
                monthlyRevenue,
            });
            setRecentSales(recent);
            setLowStockItems(lowStockList);
        } catch (error) {
            console.error('Failed to fetch dashboard stats:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const statCards = [
        {
            title: 'Total Products',
            value: stats?.totalProducts || 0,
            icon: <Package className="w-6 h-6 text-white" />,
            gradient: 'from-blue-500 to-blue-600',
            description: 'Products in inventory',
        },
        {
            title: 'Low Stock',
            value: stats?.lowStockProducts || 0,
            icon: <AlertTriangle className="w-6 h-6 text-white" />,
            gradient: 'from-amber-500 to-amber-600',
            description: 'Items below minimum level',
            onClick: () => navigate('/inventory/alerts'),
            clickable: true
        },
        {
            title: "Today's Sales",
            value: `ZMW ${stats?.todaySales.toLocaleString() || '0'}`,
            icon: <ShoppingCart className="w-6 h-6 text-white" />,
            gradient: 'from-emerald-500 to-emerald-600',
            description: 'Total sales for today',
        },
        {
            title: 'Monthly Revenue',
            value: `ZMW ${stats?.monthlyRevenue.toLocaleString() || '0'}`,
            icon: <DollarSign className="w-6 h-6 text-white" />,
            gradient: 'from-purple-500 to-purple-600',
            description: 'Revenue for current month',
        },
    ];

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-200px)]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-brand-600 to-brand-800 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute right-0 top-0 h-full w-1/2 bg-white/5 skew-x-12 transform translate-x-20"></div>
                <div className="relative z-10">
                    <h2 className="text-3xl font-bold mb-2">
                        Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}, {user?.fullName?.split(' ')[0]}!
                    </h2>
                    <p className="text-brand-100 text-lg max-w-xl">
                        Here's what's happening with your inventory today. You have <span className="font-bold text-white">{stats?.lowStockProducts} low stock items</span> requiring attention.
                    </p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => (
                    <Card
                        key={index}
                        className={`p-6 border-0 shadow-lg hover:translate-y-[-4px] transition-all duration-300 ${stat.clickable ? 'cursor-pointer' : ''}`}
                        onClick={stat.onClick}
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500 mb-1">{stat.title}</p>
                                <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                                <p className="text-xs text-gray-400 mt-2">{stat.description}</p>
                            </div>
                            <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-md`}>
                                {stat.icon}
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Sales */}
                <Card className="flex flex-col">
                    <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                        <h3 className="text-lg font-bold text-gray-800">Recent Transactions</h3>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-brand-600"
                            onClick={() => navigate('/sales')}
                        >
                            View All
                        </Button>
                    </div>
                    <div className="p-6 space-y-4">
                        {recentSales.length === 0 ? (
                            <p className="text-center text-gray-500 py-4">No recent transactions</p>
                        ) : (
                            recentSales.map((sale) => (
                                <div key={sale.id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl border border-gray-200 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 font-bold">
                                            {sale.user?.fullName?.split(' ').map((n: any) => n[0]).join('')}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{sale.receiptNumber}</p>
                                            <p className="text-sm text-gray-500">
                                                {sale.items?.[0]?.product?.name || 'Multiple items'}
                                                {sale.items?.length > 1 ? ` (+${sale.items.length - 1} more)` : ''}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-gray-900">+ ZMW {Number(sale.totalAmount).toLocaleString()}</p>
                                        <p className="text-xs text-gray-500">{new Date(sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                {/* Quick Actions / Admin */}
                <div className="space-y-6">
                    {/* Low Stock */}
                    <Card className="border border-amber-200 bg-amber-50/30">
                        <div className="p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-amber-500" />
                                Low Stock Alerts
                            </h3>
                            <div className="space-y-3">
                                {lowStockItems.length === 0 ? (
                                    <p className="text-sm text-gray-500 bg-white/60 rounded-lg p-3">No low stock items right now.</p>
                                ) : (
                                    lowStockItems.slice(0, 5).map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between p-3 bg-amber-50 rounded-lg cursor-pointer hover:bg-amber-100 transition-colors"
                                            onClick={() => navigate('/inventory/alerts')}
                                        >
                                            <div>
                                                <p className="font-medium text-gray-900">{item.name}</p>
                                                <p className="text-sm text-amber-700">
                                                    Only {item.quantity} units remaining
                                                    {item.minStockLevel != null ? ` (min ${item.minStockLevel})` : ''}
                                                </p>
                                            </div>
                                            <Button
                                                size="sm"
                                                className="bg-amber-100 text-amber-700 hover:bg-amber-200 shadow-none"
                                            >
                                                Reorder
                                            </Button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </Card>

                    {/* Admin Actions */}
                    {user?.role === 'ADMIN' && (
                        <Card>
                            <div className="p-6">
                                <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <Button
                                        variant="outline"
                                        className="h-24 flex flex-col gap-2 hover:border-brand-300 hover:bg-brand-50"
                                        onClick={() => navigate('/users')}
                                    >
                                        <Users className="w-6 h-6 text-brand-600" />
                                        <span>Manage Users</span>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="h-24 flex flex-col gap-2 hover:border-brand-300 hover:bg-brand-50"
                                        onClick={() => navigate('/reports')}
                                    >
                                        <BarChart3 className="w-6 h-6 text-brand-600" />
                                        <span>Reports</span>
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};
