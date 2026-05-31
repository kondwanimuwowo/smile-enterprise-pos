import React, { useEffect, useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { ModalShell } from './ModalShell';

interface AddProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        barcode: '',
        sku: '',
        name: '',
        description: '',
        categoryId: '',
        unitPrice: '',
        costPrice: '',
        quantity: '',
        minStockLevel: '10',
        maxStockLevel: '100',
        unitOfMeasure: 'pieces'
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
    const [newCategory, setNewCategory] = useState('');
    const [barcodeScanCount, setBarcodeScanCount] = useState(0);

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
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const incrementQuantityByScan = () => {
        setFormData((prev) => {
            const currentQty = Number.parseInt(prev.quantity || '0', 10) || 0;
            return {
                ...prev,
                quantity: String(currentQty + 1)
            };
        });
        setBarcodeScanCount((c) => c + 1);
    };

    const handleBarcodeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();

        if (!formData.barcode.trim()) return;
        incrementQuantityByScan();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const payload = {
                ...formData,
                categoryId: formData.categoryId || undefined,
                description: formData.description || undefined,
            };
            await api.post('/products', payload);
            toast.success('Product added successfully!');
            onSuccess();
            onClose();
            // Reset form
            setFormData({
                barcode: '',
                sku: '',
                name: '',
                description: '',
                categoryId: '',
                unitPrice: '',
                costPrice: '',
                quantity: '',
                minStockLevel: '10',
                maxStockLevel: '100',
                unitOfMeasure: 'pieces'
            });
            setBarcodeScanCount(0);
        } catch (error: any) {
            const firstIssue = error?.response?.data?.errors?.[0]?.message;
            toast.error(firstIssue || error.response?.data?.message || 'Failed to add product');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <ModalShell
            isOpen={isOpen}
            onClose={onClose}
            title="Add New Product"
            subtitle="Inventory"
            maxWidthClass="max-w-3xl"
            contentClassName="p-6"
            footer={
                <div className="flex gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="flex-1"
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        form="add-product-form"
                        className="flex-1"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Adding...' : 'Add Product'}
                    </Button>
                </div>
            }
        >
                <form id="add-product-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Barcode (Optional)
                            </label>
                            <Input
                                name="barcode"
                                value={formData.barcode}
                                onChange={handleChange}
                                onKeyDown={handleBarcodeKeyDown}
                                placeholder="Scan or enter barcode"
                                autoFocus
                            />
                            <p className="mt-1 text-xs text-gray-500">Leave blank to auto-generate an internal barcode. Scan + Enter adds 1 to quantity.</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                SKU <span className="text-red-500">*</span>
                            </label>
                            <Input
                                name="sku"
                                value={formData.sku}
                                onChange={handleChange}
                                placeholder="Product SKU"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Product Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter product name"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Product description"
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                            rows={3}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Category
                        </label>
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
                            <Input
                                value={newCategory}
                                onChange={(e) => setNewCategory(e.target.value)}
                                placeholder="New category"
                            />
                            <Button type="button" variant="outline" onClick={handleAddCategory}>Add</Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Unit Price (ZMW) <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.01"
                                name="unitPrice"
                                value={formData.unitPrice}
                                onChange={handleChange}
                                placeholder="0.00"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Cost Price (ZMW) <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.01"
                                name="costPrice"
                                value={formData.costPrice}
                                onChange={handleChange}
                                placeholder="0.00"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Initial Quantity
                            </label>
                            <Input
                                type="number"
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                placeholder="0"
                            />
                            {barcodeScanCount > 0 && (
                                <p className="mt-1 text-xs text-emerald-600">Scanned {barcodeScanCount} time(s)</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Min Stock Level
                            </label>
                            <Input
                                type="number"
                                name="minStockLevel"
                                value={formData.minStockLevel}
                                onChange={handleChange}
                                placeholder="10"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Max Stock Level
                            </label>
                            <Input
                                type="number"
                                name="maxStockLevel"
                                value={formData.maxStockLevel}
                                onChange={handleChange}
                                placeholder="100"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Unit of Measure
                        </label>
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
