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

export const RestockModal: React.FC<Props> = ({ isOpen, product, onClose, onSuccess }) => {
    const [barcode, setBarcode] = useState('');
    const [expectedBarcode, setExpectedBarcode] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [reference, setReference] = useState('');
    const [supplier, setSupplier] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGeneratingBarcode, setIsGeneratingBarcode] = useState(false);
    const isValid = barcode.trim() === expectedBarcode && quantity > 0;

    const generateBarcodeForProduct = async () => {
        if (!product) return;
        setIsGeneratingBarcode(true);
        try {
            const res = await api.post(`/products/${product.id}/generate-barcode`);
            const generated = res?.data?.data?.barcode;
            if (!generated) throw new Error('No barcode returned');
            setExpectedBarcode(generated);
            setBarcode(generated);
            toast.success('Internal barcode generated.');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to generate barcode');
        } finally {
            setIsGeneratingBarcode(false);
        }
    };

    useEffect(() => {
        if (!isOpen || !product) return;
        setBarcode('');
        setExpectedBarcode(product.barcode || '');
        setQuantity(1);
        setReference('');
        setSupplier('');
        setIsSubmitting(false);
        if (!product.barcode || !product.barcode.trim()) {
            void generateBarcodeForProduct();
        }
    }, [isOpen, product]);

    const doSubmit = async () => {
        if (!product) return;
        if (!expectedBarcode.trim()) {
            toast.error('No barcode available yet. Generate one first.');
            return;
        }
        if (!barcode.trim()) {
            toast.error('Scan or enter the barcode.');
            return;
        }
        if (barcode.trim() !== expectedBarcode) {
            toast.error('Barcode does not match this product.');
            return;
        }
        if (!Number.isFinite(quantity) || quantity <= 0) {
            toast.error('Enter a quantity greater than zero.');
            return;
        }

        setIsSubmitting(true);
        try {
            await api.post(`/products/${product.id}/adjust`, {
                type: 'RESTOCK',
                quantity,
                reason: reference ? `Restock: ${reference}` : 'Restock via modal',
                supplier
            });
            toast.success('Stock added.');
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to restock');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await doSubmit();
    };

    if (!product) return null;

    return (
        <ModalShell
            isOpen={isOpen}
            onClose={onClose}
            title={product.name}
            subtitle="Re-Stock"
            maxWidthClass="max-w-lg"
            contentClassName="px-6 py-5"
            footer={
                <div className="flex gap-3">
                    <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button type="submit" form="restock-form" className="flex-1" disabled={isSubmitting || !isValid}>
                        {isSubmitting ? 'Saving...' : 'Add Stock'}
                    </Button>
                </div>
            }
        >
                <form id="restock-form" onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Scan/Enter Barcode</label>
                        <div className="flex gap-2">
                            <Input
                                value={barcode}
                                onChange={(e) => setBarcode(e.target.value)}
                                placeholder="Barcode"
                                autoFocus
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={generateBarcodeForProduct}
                                disabled={isGeneratingBarcode}
                            >
                                {isGeneratingBarcode ? 'Generating...' : expectedBarcode ? 'Re-generate' : 'Generate'}
                            </Button>
                        </div>
                        {!expectedBarcode ? (
                            <p className="text-xs text-amber-600 mt-1">
                                This product has no barcode yet. Generate one to continue.
                            </p>
                        ) : (
                            <p className="text-xs text-gray-500 mt-1">Expected barcode: {expectedBarcode}</p>
                        )}
                        {barcode && expectedBarcode && barcode.trim() !== expectedBarcode && (
                            <p className="text-xs text-red-500 mt-1">Barcode does not match this product.</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                        <Input
                            type="number"
                            min={0}
                            value={quantity || ''}
                            onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 0)}
                            placeholder="0"
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Supplier / Source (optional)</label>
                            <Input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="Supplier name or PO#" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Reference / Note</label>
                            <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Delivery note, invoice, etc." />
                        </div>
                    </div>
                </form>
        </ModalShell>
    );
};
