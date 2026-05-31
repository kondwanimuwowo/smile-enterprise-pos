import React, { useEffect, useState } from 'react';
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

export const EditProductModal: React.FC<Props> = ({ isOpen, product, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        barcode: '',
        sku: '',
        name: '',
        description: '',
        categoryId: '',
        unitPrice: '',
        costPrice: '',
        minStockLevel: '',
        maxStockLevel: '',
        unitOfMeasure: 'pieces',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isScanAdjusting, setIsScanAdjusting] = useState(false);
    const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
    const [newCategory, setNewCategory] = useState('');
    const [liveQuantity, setLiveQuantity] = useState(0);
    const [barcodeScanCount, setBarcodeScanCount] = useState(0);

    useEffect(() => {
        if (product) {
            setFormData({
                barcode: product.barcode || '',
                sku: product.sku || '',
                name: product.name || '',
                description: product.description || '',
                categoryId: product.category?.id || '',
                unitPrice: product.unitPrice?.toString() || '',
                costPrice: product.costPrice?.toString() || '',
                minStockLevel: product.minStockLevel?.toString() || '',
                maxStockLevel: product.maxStockLevel?.toString() || '',
                unitOfMeasure: product.unitOfMeasure || 'pieces',
            });
            setLiveQuantity(product.quantity || 0);
            setBarcodeScanCount(0);
        }
    }, [product, isOpen]);

    useEffect(() => {
        if (isOpen) {
            loadCategories();
        }
    }, [isOpen]);

    const loadCategories = async () => {
        try {
            const res = await api.get('/categories');
            setCategories(res.data?.data || []);
        } catch (e) {
            console.warn('Failed to load categories', e);
        }
    };

    const handleAddCategory = async () => {
        if (!newCategory.trim()) return;
        try {
            const res = await api.post('/categories', { name: newCategory.trim() });
            setCategories((prev) => [...prev, res.data.data]);
            setFormData((fd) => ({ ...fd, categoryId: res.data.data.id }));
            setNewCategory('');
            toast.success('Category added');
        } catch (e: any) {
            toast.error(e.response?.data?.message || 'Failed to add category');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleBarcodeKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();

        if (!product || isScanAdjusting || !formData.barcode.trim()) return;

        setIsScanAdjusting(true);
        try {
            await api.post(`/products/${product.id}/adjust`, {
                type: 'RESTOCK',
                quantity: 1,
                reason: 'Barcode scan increment'
            });
            setLiveQuantity((q) => q + 1);
            setBarcodeScanCount((c) => c + 1);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to apply barcode scan');
        } finally {
            setIsScanAdjusting(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!product) return;
        setIsSubmitting(true);
        try {
            const payload = {
                ...formData, // quantity intentionally excluded
                categoryId: formData.categoryId || undefined,
                description: formData.description || undefined,
            };
            await api.put(`/products/${product.id}`, payload);
            toast.success('Product updated successfully.');
            onSuccess();
            onClose();
        } catch (error: any) {
            const firstIssue = error?.response?.data?.errors?.[0]?.message;
            toast.error(firstIssue || error.response?.data?.message || 'Failed to update product');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!product) return null;

    return (
        <ModalShell
            isOpen={isOpen && !!product}
            onClose={onClose}
            title={product?.name || 'Edit Product'}
            subtitle="Edit Product"
            maxWidthClass="max-w-3xl"
            contentClassName="p-6"
            footer={
                <div className="flex gap-3">
                    <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button type="submit" form="edit-product-form" className="flex-1" disabled={isSubmitting}>
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            }
        >
                <form id="edit-product-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Barcode</label>
                            <Input
                                name="barcode"
                                value={formData.barcode}
                                onChange={handleChange}
                                onKeyDown={handleBarcodeKeyDown}
                                required
                            />
                            <p className="mt-1 text-xs text-gray-500">Each barcode scan + Enter adds 1 to stock.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                            <Input name="sku" value={formData.sku} onChange={handleChange} required />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                        <Input name="name" value={formData.name} onChange={handleChange} required />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                            rows={3}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                            name="categoryId"
                            value={formData.categoryId}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                        >
                            <option value="">Select category</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        <div className="mt-2 flex gap-2">
                            <Input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="New category" />
                            <Button type="button" variant="outline" onClick={handleAddCategory}>Add</Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price (ZMW)</label>
                            <Input type="number" step="0.01" name="unitPrice" value={formData.unitPrice} onChange={handleChange} required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Cost Price (ZMW)</label>
                            <Input type="number" step="0.01" name="costPrice" value={formData.costPrice} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Current Quantity</label>
                            <Input value={liveQuantity} disabled />
                            <p className="text-xs text-gray-500 mt-1">
                                {barcodeScanCount > 0
                                    ? `Scanned ${barcodeScanCount} time(s) in this session.`
                                    : 'Adjust stock via Re-Stock / Use, or scan barcode + Enter.'}
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Min Stock Level</label>
                                <Input type="number" min={0} name="minStockLevel" value={formData.minStockLevel} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Max Stock Level</label>
                                <Input type="number" min={0} name="maxStockLevel" value={formData.maxStockLevel} onChange={handleChange} />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Unit of Measure</label>
                        <select
                            name="unitOfMeasure"
                            value={formData.unitOfMeasure}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                        >
                            <option value="pieces">Pieces</option>
                            <option value="kg">Kilograms</option>
                            <option value="liters">Liters</option>
                            <option value="meters">Meters</option>
                            <option value="boxes">Boxes</option>
                        </select>
                    </div>

                </form>
        </ModalShell>
    );
};
