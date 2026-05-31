import React from 'react';
import { X } from 'lucide-react';

interface ModalShellProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    headerRight?: React.ReactNode;
    maxWidthClass?: string;
    contentClassName?: string;
}

export const ModalShell: React.FC<ModalShellProps> = ({
    isOpen,
    onClose,
    title,
    subtitle,
    children,
    footer,
    headerRight,
    maxWidthClass = 'max-w-2xl',
    contentClassName = 'p-6 space-y-4',
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className={`bg-white rounded-3xl shadow-2xl w-full max-h-[92vh] overflow-y-auto border border-white/70 ${maxWidthClass}`}>
                <div className="sticky top-0 z-10 bg-gradient-to-r from-slate-50 to-white border-b border-gray-200 px-6 py-5 flex justify-between items-center">
                    <div className="min-w-0">
                        {subtitle && (
                            <p className="text-xs uppercase text-gray-500 font-semibold tracking-wide">{subtitle}</p>
                        )}
                        <h2 className="text-xl font-bold text-gray-900 truncate">{title}</h2>
                    </div>
                    <div className="flex items-center gap-2">
                        {headerRight}
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-700 transition-colors p-1 rounded-lg hover:bg-gray-100"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className={contentClassName}>{children}</div>

                {footer && (
                    <div className="sticky bottom-0 bg-white/95 backdrop-blur border-t border-gray-200 px-6 py-4">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
};
