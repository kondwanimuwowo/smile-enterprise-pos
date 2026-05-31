import React, { useEffect, useRef, useState } from 'react';
import { Bell, Search, Menu, X, AlertTriangle, Loader2, Wifi, WifiOff } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import toast from 'react-hot-toast';

interface HeaderProps {
    onMenuClick: () => void;
    isMenuOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick, isMenuOpen }) => {
    const { user } = useAuthStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [online, setOnline] = useState<boolean>(navigator.onLine);
    const notifRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const goOnline = () => setOnline(true);
        const goOffline = () => setOnline(false);
        window.addEventListener('online', goOnline);
        window.addEventListener('offline', goOffline);
        return () => {
            window.removeEventListener('online', goOnline);
            window.removeEventListener('offline', goOffline);
        };
    }, []);

    const loadNotifications = async () => {
        try {
            setIsLoading(true);
            const res = await api.get('/products/low-stock');
            setNotifications(res.data.data || []);
        } catch (error) {
            toast.error('Failed to load alerts');
        } finally {
            setIsLoading(false);
        }
    };

    const toggleNotifications = () => {
        const next = !showNotifications;
        setShowNotifications(next);
        if (next && notifications.length === 0) {
            loadNotifications();
        }
    };

    // Close notification popover on outside click
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (showNotifications && notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setShowNotifications(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [showNotifications]);

    return (
        <header className="sticky top-0 z-10 glass border-b border-gray-200/[0.55]">
            <div className="px-6 py-4">
                <div className="flex items-center justify-between">
                    {/* Left side - Search */}
                    <div className="flex-1 max-w-xl">
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-4 w-4 text-gray-400 group-focus-within:text-brand-500 transition-colors" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search products, sales, or customers..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 w-full px-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all placeholder:text-gray-400 text-sm"
                            />
                        </div>
                    </div>

                    {/* Right side - User & Notifications */}
                    <div className="flex items-center space-x-4">
                        {/* Online/Offline indicator */}
                        <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${online ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                            {online ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                            <span>{online ? 'Online' : 'Offline'}</span>
                        </div>

                        {/* Notifications */}
                        <div className="relative" ref={notifRef}>
                            <button
                                className="relative p-2.5 text-gray-500 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all"
                                onClick={toggleNotifications}
                            >
                                <Bell className="w-5 h-5" />
                                {notifications.length > 0 && (
                                    <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                                )}
                            </button>
                            {showNotifications && (
                                <div className="absolute right-0 mt-2 w-80 bg-white shadow-xl rounded-xl border border-gray-200 z-30">
                                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                                        <span className="font-semibold text-gray-800">Low Stock Alerts</span>
                                        {isLoading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
                                    </div>
                                    <div className="max-h-64 overflow-y-auto">
                                        {notifications.length === 0 && !isLoading ? (
                                            <div className="p-4 text-sm text-gray-500 text-center">All good. No alerts.</div>
                                        ) : (
                                            notifications.map((n) => (
                                                <div key={n.id} className="p-3 flex items-start gap-3 hover:bg-gray-50">
                                                    <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                                                        <AlertTriangle className="w-4 h-4" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-semibold text-gray-800">{n.name}</p>
                                                        <p className="text-xs text-gray-500">Stock: {n.quantity} / Min: {n.minStockLevel}</p>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="h-6 w-px bg-gray-200 hidden md:block"></div>

                        {/* User name & Date (Desktop) */}
                        <div className="hidden md:block pl-2 text-left">
                            <p className="text-sm font-bold text-gray-900 leading-none">{user?.fullName}</p>
                            <p className="text-xs text-gray-500 font-medium mt-1.5 uppercase tracking-wider">
                                {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                        </div>

                        {/* Mobile menu button */}
                        <button
                            className="md:hidden p-2 text-gray-600 hover:text-gray-900"
                            onClick={onMenuClick}
                        >
                            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

            </div>
        </header>
    );
};
