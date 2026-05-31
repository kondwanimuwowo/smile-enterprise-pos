import React, { useEffect, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { Button } from '../ui/Button';
import api from '../../services/api';
import { format } from 'date-fns';
import { Input } from '../ui/Input';
import { ModalShell } from './ModalShell';

interface Movement {
    id: string;
    movementType: string;
    quantityChange: number;
    previousQuantity: number;
    newQuantity: number;
    reason?: string | null;
    createdAt: string;
    product?: { name?: string; barcode?: string };
    user?: { fullName?: string; email?: string };
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export const InventoryHistoryModal: React.FC<Props> = ({ isOpen, onClose }) => {
    const [items, setItems] = useState<Movement[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [type, setType] = useState<string>('ALL');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const exportCsv = () => {
        if (!items.length) return;
        const rows = [
            ['Product', 'Barcode', 'Type', 'Change', 'Previous', 'New', 'Reason', 'User', 'Email', 'Timestamp'],
            ...items.map((m) => [
                m.product?.name || '',
                m.product?.barcode || '',
                m.movementType,
                m.quantityChange,
                m.previousQuantity,
                m.newQuantity,
                m.reason || '',
                m.user?.fullName || '',
                m.user?.email || '',
                m.createdAt
            ])
        ];
        const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'inventory-history.csv';
        link.click();
        URL.revokeObjectURL(url);
    };

    useEffect(() => {
        if (isOpen) {
            load();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, page, type, startDate, endDate]);

    const load = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            params.set('limit', '20');
            params.set('page', page.toString());
            if (type !== 'ALL') params.set('type', type);
            if (startDate) params.set('startDate', startDate);
            if (endDate) params.set('endDate', endDate);
            const res = await api.get(`/products/stock-movements/history?${params.toString()}`);
            setItems(res.data?.data || []);
            setPages(res.data?.pagination?.pages || 1);
        } catch (error) {
            console.error('Failed to load inventory history', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ModalShell
            isOpen={isOpen}
            onClose={onClose}
            title="Restock & Use Logs"
            subtitle="Inventory History"
            maxWidthClass="max-w-5xl"
            contentClassName="p-0"
            headerRight={
                <Button variant="outline" size="sm" onClick={load} disabled={isLoading}>
                    Refresh
                </Button>
            }
            footer={
                <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Page {page} of {pages}</span>
                    <div className="flex gap-2">
                        <Button size="sm" variant="outline" disabled={page <= 1 || isLoading} onClick={() => { setPage((p) => Math.max(1, p - 1)); }}>
                            Prev
                        </Button>
                        <Button size="sm" variant="outline" disabled={page >= pages || isLoading} onClick={() => { setPage((p) => p + 1); }}>
                            Next
                        </Button>
                    </div>
                </div>
            }
        >
                <div className="flex flex-col gap-3 px-6 py-4 border-b border-gray-200 bg-white">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Type</label>
                            <select
                                value={type}
                                onChange={(e) => { setPage(1); setType(e.target.value); }}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                            >
                                <option value="ALL">All</option>
                                <option value="RESTOCK">Restock</option>
                                <option value="USE">Use / Remove</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">From</label>
                            <Input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setPage(1); }} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">To</label>
                            <Input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setPage(1); }} />
                        </div>
                        <div className="flex items-end">
                            <Button variant="outline" size="sm" onClick={() => { setStartDate(''); setEndDate(''); setType('ALL'); setPage(1); load(); }} disabled={isLoading}>
                                Clear Filters
                            </Button>
                        </div>
                        <div className="flex items-end">
                            <Button variant="secondary" size="sm" onClick={() => exportCsv()} disabled={isLoading || items.length === 0}>
                                Download CSV
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Product</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Change</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Reason</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">User</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">When</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-6 text-center text-gray-500">Loading...</td>
                                </tr>
                            ) : items.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-6 text-center text-gray-500">No history yet.</td>
                                </tr>
                            ) : (
                                items.map((m) => (
                                    <tr key={m.id} className="hover:bg-gray-50/70">
                                        <td className="px-4 py-3">
                                            <div className="text-sm font-semibold text-gray-900">{m.product?.name || 'Product'}</div>
                                            <div className="text-xs text-gray-500">{m.product?.barcode}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${m.quantityChange > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                                {m.quantityChange > 0 ? '+' : ''}{m.quantityChange}
                                            </span>
                                            <div className="text-xs text-gray-500">Prev {m.previousQuantity} → {m.newQuantity}</div>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-800">{m.reason || '—'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-800">
                                            {m.user?.fullName || 'System'}
                                            <div className="text-xs text-gray-500">{m.user?.email}</div>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-800">
                                            <div className="flex items-center gap-1">
                                                <Clock3 className="w-4 h-4 text-gray-400" />
                                                <span>{format(new Date(m.createdAt), 'MMM d, yyyy HH:mm')}</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
        </ModalShell>
    );
};
