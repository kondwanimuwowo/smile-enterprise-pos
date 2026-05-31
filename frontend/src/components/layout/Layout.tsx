import React, { type ReactNode, useState } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { MobileMenu } from './MobileMenu';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';

interface LayoutProps {
    children: ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { logout } = useAuthStore();
    const IDLE_MS = 30 * 60 * 1000; // 30 minutes

    React.useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        const reset = () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                logout();
                const isElectron = /electron/i.test(navigator.userAgent);
                if (isElectron) {
                    window.location.hash = '#/login';
                } else {
                    window.location.href = '/login';
                }
            }, IDLE_MS);
        };
        const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
        events.forEach((e) => window.addEventListener(e, reset));
        reset();
        return () => {
            clearTimeout(timer);
            events.forEach((e) => window.removeEventListener(e, reset));
        };
    }, [logout]);

    return (
        <div className="min-h-screen bg-gray-100/80 font-sans text-gray-900 flex">
            <Sidebar />
            <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
            <div className="flex-1 flex flex-col min-w-0">
                <Header onMenuClick={() => setIsMobileMenuOpen(true)} isMenuOpen={isMobileMenuOpen} />
                <main className="flex-1 p-8 overflow-y-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="w-full flex-1"
                    >
                        {children}
                    </motion.div>
                </main>
            </div>
        </div>
    );
};
