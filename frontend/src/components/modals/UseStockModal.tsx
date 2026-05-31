import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { ModalShell } from './ModalShell';

import type { Product } from '../../types/product';

interface Props {
    isOpen: boolean;
    product: Product | null;
    onClose: () => void;
    onSuccess: () => void;
}

export const UseStockModal: React.FC<Props> = ({ isOpen, product, onClose, onSuccess }) => {
    const [quantity, setQuantity] = useState(0);
    const [reason, setReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isValid = quantity > 0 && reason.trim().length > 0;

    useEffect(() => {
        if (product) {
            setQuantity(0);
            setReason('');
        }
    }, [product, isOpen]);

    if (!product) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!Number.isFinite(quantity) || quantity <= 0) {
            toast.error('Enter a quantity greater than zero.');
            return;
        }
        if (!reason.trim()) {
            toast.error('Provide a reason.');
            return;
        }
        setIsSubmitting(true);
        try {
            await api.post(`/products/${product.id}/adjust`, {
                type: 'USE',
                quantity,
                reason
            });
            toast.success('Stock updated.');
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to update stock');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <ModalShell
            isOpen={isOpen}
            onClose={onClose}
            title={product.name}
            subtitle="Use / Remove Stock"
            maxWidthClass="max-w-lg"
            contentClassName="px-6 py-5"
            footer={
                <div className="flex gap-3">
                    <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button type="submit" form="use-stock-form" className="flex-1" disabled={isSubmitting || !isValid}>
                        {isSubmitting ? 'Saving...' : 'Update Stock'}
                    </Button>
                </div>
            }
        >
                <form id="use-stock-form" onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Quantity to Use</label>
                        <Input
                            type="number"
                            min={0}
                            value={quantity || ''}
                            onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 0)}
                            placeholder="0"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                        <Input
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="e.g., Damaged, Sample, Expired"
                        />
                    </div>
                </form>
        </ModalShell>
    );
};
