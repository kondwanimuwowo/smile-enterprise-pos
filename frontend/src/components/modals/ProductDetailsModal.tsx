import React from 'react';
import { X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { formatCurrency } from '../../utils/format';

import type { Product } from '../../types/product';

interface Props {
    isOpen: boolean;
    product: Product | null;
    onClose: () => void;
    onRestock: (product: Product) => void;
    onUse: (product: Product) => void;
    onEdit?: (product: Product) => void;
    canEdit?: boolean;
    onArchive?: (product: Product) => void;
    onRestore?: (product: Product) => void;
}

export const ProductDetailsModal: React.FC<Props> = ({ isOpen, product, onClose, onRestock, onUse, onEdit, canEdit, onArchive, onRestore }) => {
    if (!isOpen || !product) return null;

    const isLow = product.quantity <= (product.minStockLevel ?? 0);

    return (
        <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto border border-white/70">
                <div className="sticky top-0 z-10 bg-gradient-to-r from-slate-50 to-white border-b border-gray-200 px-6 py-5 flex justify-between items-center">
                    <div className="flex items-center gap-4 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 font-bold text-lg flex items-center justify-center border border-brand-200 shadow-sm shrink-0">
                            {product.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs uppercase text-gray-500 font-semibold tracking-wide">Product Details</p>
                            <h2 className="text-2xl font-bold text-gray-900 truncate">{product.name}</h2>
                            <div className="mt-1">
                                {isLow ? <Badge variant="warning">Low Stock</Badge> : <Badge variant="success">In Stock</Badge>}
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors p-1 rounded-lg hover:bg-gray-100">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="rounded-2xl border border-gray-200 bg-gray-50/60 p-4 space-y-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Identity</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Barcode</label>
                                    <Input value={product.barcode} disabled />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">SKU</label>
                                    <Input value={product.sku} disabled />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                                <Input value={product.category?.name || 'General'} disabled />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Unit of Measure</label>
                                <Input value={product.unitOfMeasure || 'pieces'} disabled />
                            </div>
                        </div>

                        <div className="rounded-2xl border border-gray-200 bg-gray-50/60 p-4 space-y-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Pricing</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Unit Price</label>
                                    <Input value={formatCurrency(product.unitPrice)} disabled />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Cost Price</label>
                                    <Input value={formatCurrency(product.costPrice)} disabled />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Current Qty</label>
                                    <Input value={product.quantity} disabled />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Min</label>
                                    <Input value={product.minStockLevel ?? 0} disabled />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Max</label>
                                    <Input value={product.maxStockLevel ?? 0} disabled />
                                </div>
                            </div>
                            <p className="text-xs text-gray-500">Use the actions below to restock or remove inventory.</p>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-4">
                        <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Description</label>
                        <textarea
                            value={product.description || 'No description provided.'}
                            disabled
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-sm text-gray-800"
                            rows={4}
                        />
                    </div>
                </div>

                <div className="sticky bottom-0 bg-white/95 backdrop-blur border-t border-gray-200 px-6 py-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <Button type="button" className="flex-1" onClick={() => onRestock(product)}>
                            Re-Stock
                        </Button>
                        <Button type="button" variant="outline" className="flex-1" onClick={() => onUse(product)}>
                            Use / Remove
                        </Button>
                        {canEdit && onEdit && (
                            <Button type="button" variant="secondary" className="flex-1" onClick={() => onEdit(product)}>
                                Edit Product
                            </Button>
                        )}
                        {canEdit && onArchive && onRestore && (
                            product.isActive ? (
                                <Button type="button" variant="outline" className="flex-1" onClick={() => onArchive(product)}>
                                    Archive
                                </Button>
                            ) : (
                                <Button type="button" variant="outline" className="flex-1" onClick={() => onRestore(product)}>
                                    Restore
                                </Button>
                            )
                        )}
                        <Button type="button" variant="ghost" className="flex-1" onClick={onClose}>
                            Close
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
