import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    BarChart3,
    Settings,
    LogOut,
    Users,
    User as UserIcon,
    Receipt,
    AlertTriangle,
    BookOpen,
} from 'lucide-react';
import { cn } from '../ui/Button';

export const Sidebar: React.FC = () => {
    const { logout, user } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        {
            to: '/dashboard',
            icon: <LayoutDashboard className="w-5 h-5" />,
            label: 'Dashboard',
            roles: ['ADMIN', 'CASHIER'],
        },
        {
            to: '/pos',
            icon: <ShoppingCart className="w-5 h-5" />,
            label: 'Point of Sale',
            roles: ['ADMIN', 'CASHIER'],
        },
        {
            to: '/inventory',
            icon: <Package className="w-5 h-5" />,
            label: 'Inventory',
            roles: ['ADMIN', 'CASHIER'],
        },
        {
            to: '/sales',
            icon: <Receipt className="w-5 h-5" />,
            label: 'Sales History',
            roles: ['ADMIN', 'CASHIER'],
        },
        {
            to: '/inventory/alerts',
            icon: <AlertTriangle className="w-5 h-5" />,
            label: 'Stock Alerts',
            roles: ['ADMIN'],
        },
        {
            to: '/reports',
            icon: <BarChart3 className="w-5 h-5" />,
            label: 'Reports',
            roles: ['ADMIN'],
        },
        {
            to: '/users',
            icon: <Users className="w-5 h-5" />,
            label: 'User Management',
            roles: ['ADMIN'],
        },
        {
            to: '/settings',
            icon: <Settings className="w-5 h-5" />,
            label: 'Settings',
            roles: ['ADMIN'],
        },
        {
            to: '/manual',
            icon: <BookOpen className="w-5 h-5" />,
            label: 'Manual',
            roles: ['ADMIN', 'CASHIER'],
        },
        {
            to: '/account',
            icon: <UserIcon className="w-5 h-5" />,
            label: 'My Account',
            roles: ['ADMIN', 'CASHIER'],
        },
    ];

    return (
        <aside className="w-64 bg-white border-r border-gray-200 h-screen sticky top-0 hidden md:flex flex-col z-20 overflow-y-auto">
            <div className="p-6">
                <div className="flex items-center space-x-3 mb-10 pl-2">
                    <div className="text-brand-600">
                        <ShoppingCart className="w-8 h-8" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 leading-tight">Smile</h2>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider -mt-0.5">Enterprise</p>
                    </div>
                </div>

                <nav className="space-y-1.5">
                    {navItems
                        .filter((item) => item.roles.includes(user?.role || ''))
                        .map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.to === '/inventory' || item.to === '/dashboard' || item.to === '/'}
                                className={({ isActive }) =>
                                    cn(
                                        "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                                        isActive
                                            ? 'bg-brand-50 text-brand-700 shadow-sm'
                                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    )
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <span className={cn("transition-colors", isActive ? "text-brand-600" : "text-gray-400 group-hover:text-gray-600")}>
                                            {item.icon}
                                        </span>
                                        <span className="font-medium">{item.label}</span>
                                    </>
                                )}
                            </NavLink>
                        ))}
                </nav>
            </div>

            <div className="mt-auto p-3 border-t border-gray-200">
                <button
                    type="button"
                    onClick={() => navigate('/account')}
                    className="w-full flex items-center space-x-2 mb-3 p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left"
                >
                    <div className="w-8 h-8 bg-brand-100 rounded-md flex items-center justify-center text-brand-700 font-bold border border-brand-300 text-xs">
                        {user?.fullName?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate">{user?.fullName}</p>
                        <p className="text-xs text-gray-500 capitalize">{user?.role?.toLowerCase()}</p>
                    </div>
                </button>

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-gray-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors text-xs font-medium"
                >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                </button>
            </div>
        </aside>
    );
};
