import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Filter, MoreVertical, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/format';
import { AddProductModal } from '../../components/modals/AddProductModal';
import { ProductDetailsModal } from '../../components/modals/ProductDetailsModal';
import { RestockModal } from '../../components/modals/RestockModal';
import { UseStockModal } from '../../components/modals/UseStockModal';
import { EditProductModal } from '../../components/modals/EditProductModal';
import { useAuthStore } from '../../store/authStore';
import { InventoryHistoryModal } from '../../components/modals/InventoryHistoryModal';


import type { Product } from '../../types/product';

export const InventoryPage: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [isRestockOpen, setIsRestockOpen] = useState(false);
    const [isUseOpen, setIsUseOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const { user } = useAuthStore();
    const [showLowStockOnly, setShowLowStockOnly] = useState(false);
    const [statusView, setStatusView] = useState<'active' | 'archived'>('active');
    const [openActions, setOpenActions] = useState<{ id: string; top: number; left: number } | null>(null);

    useEffect(() => {
        fetchProducts();
    }, [statusView]);

    useEffect(() => {
        if (!openActions) return;

        const handleOutsideClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (target.closest('[data-actions-trigger]') || target.closest('[data-actions-menu]')) {
                return;
            }
            setOpenActions(null);
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpenActions(null);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [openActions]);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const response = await api.get(`/products?status=${statusView}`);
            setProducts(response.data.data);
        } catch (error) {
            console.error('Failed to fetch products:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredProducts = products
        .filter(p =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.barcode.includes(searchQuery)
        )
        .filter(p => (statusView === 'active' && showLowStockOnly ? p.quantity <= (p.minStockLevel ?? 0) : true));

    const handleOpenDetails = (product: Product) => {
        setOpenActions(null);
        setSelectedProduct(product);
        setIsDetailsOpen(true);
    };

    const handleOpenEdit = (product: Product) => {
        setOpenActions(null);
        setSelectedProduct(product);
        setIsEditOpen(true);
    };

    const handleArchive = async (product: Product) => {
        try {
            setOpenActions(null);
            await api.post(`/products/${product.id}/archive`);
            toast.success('Product archived');
            fetchProducts();
            setIsDetailsOpen(false);
        } catch (e: any) {
            toast.error(e.response?.data?.message || 'Failed to archive');
        }
    };

    const handleRestore = async (product: Product) => {
        try {
            setOpenActions(null);
            await api.post(`/products/${product.id}/restore`);
            toast.success('Product restored');
            fetchProducts();
            setIsDetailsOpen(false);
        } catch (e: any) {
            toast.error(e.response?.data?.message || 'Failed to restore');
        }
    };

    const handleOpenRestock = (product: Product) => {
        setOpenActions(null);
        setSelectedProduct(product);
        setIsRestockOpen(true);
    };

    const handleOpenUse = (product: Product) => {
        setOpenActions(null);
        setSelectedProduct(product);
        setIsUseOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="relative w-full sm:w-96">
                    <Input
                        icon={<Search className="w-4 h-4" />}
                        placeholder="Search inventory..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    {user?.role === 'ADMIN' && (
                        <Button
                            variant="outline"
                            className="flex-1 sm:flex-none"
                            onClick={() => setIsHistoryOpen(true)}
                        >
                            View Inventory History
                        </Button>
                    )}
                    <Button
                        variant={showLowStockOnly ? 'primary' : 'outline'}
                        className="flex-1 sm:flex-none"
                        disabled={statusView === 'archived'}
                        onClick={() => setShowLowStockOnly((v) => !v)}
                    >
                        <Filter className="w-4 h-4 mr-2" />
                        {showLowStockOnly ? 'Clear Low Stock' : 'Low Stock Only'}
                    </Button>
                    {user?.role === 'ADMIN' && (
                        <Button
                            variant={statusView === 'archived' ? 'primary' : 'outline'}
                            className="flex-1 sm:flex-none"
                            onClick={() => {
                                setStatusView((prev) => (prev === 'active' ? 'archived' : 'active'));
                                setShowLowStockOnly(false);
                                setOpenActions(null);
                            }}
                        >
                            {statusView === 'archived' ? 'View Active' : 'View Archived'}
                        </Button>
                    )}
                    <Button
                        className="flex-1 sm:flex-none shadow-lg shadow-brand-500/20"
                        onClick={() => setIsAddModalOpen(true)}
                        disabled={statusView === 'archived'}
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                    </Button>
                </div>
            </div>

            {statusView === 'archived' && (
                <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2">
                    Archived products view: use Actions to restore items back to active inventory.
                </div>
            )}

            <Card className="overflow-visible">
                <div className="overflow-x-auto overflow-y-visible relative">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">SKU / Barcode</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                        Loading inventory...
                                    </td>
                                </tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                        No products found.
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => (
                                    <tr
                                        key={product.id}
                                        className="hover:bg-gray-50/50 transition-colors group cursor-pointer"
                                        onClick={() => handleOpenDetails(product)}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 flex-shrink-0 bg-brand-50 rounded-lg flex items-center justify-center text-brand-600 font-bold text-lg">
                                                    {product.name.charAt(0)}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                                            {product.barcode}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {product.category?.name || 'General'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            {product.quantity}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900 font-medium">
                                            {formatCurrency(product.unitPrice)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            {product.isActive === false ? (
                                                <Badge variant="outline">Archived</Badge>
                                            ) : product.quantity <= product.minStockLevel ? (
                                                <Badge variant="warning" className="gap-1">
                                                    <AlertTriangle className="w-3 h-3" />
                                                    Low Stock
                                                </Badge>
                                            ) : (
                                                <Badge variant="success">In Stock</Badge>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium relative">
                                            <button
                                                data-actions-trigger
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
                                                    const menuWidth = 176;
                                                    const left = Math.min(
                                                        Math.max(8, rect.right - menuWidth),
                                                        window.innerWidth - menuWidth - 8
                                                    );
                                                    setOpenActions((prev) =>
                                                        prev?.id === product.id
                                                            ? null
                                                            : { id: product.id, top: rect.bottom + 2, left }
                                                    );
                                                }}
                                                className="text-gray-400 hover:text-brand-600 transition-colors"
                                                title="Product actions"
                                            >
                                                <MoreVertical className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Pagination (Mock) */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                    <p className="text-sm text-gray-500">
                        Showing {filteredProducts.length} {statusView === 'archived' ? 'archived' : 'active'} results
                    </p>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled>Previous</Button>
                        <Button variant="outline" size="sm" disabled>Next</Button>
                    </div>
                </div>
            </Card>

            <AddProductModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSuccess={fetchProducts}
            />

            <ProductDetailsModal
                isOpen={isDetailsOpen}
                product={selectedProduct}
                onClose={() => {
                    setIsDetailsOpen(false);
                    setSelectedProduct(null);
                }}
                onRestock={handleOpenRestock}
                onUse={handleOpenUse}
                onEdit={handleOpenEdit}
                canEdit={user?.role === 'ADMIN'}
                onArchive={handleArchive}
                onRestore={handleRestore}
            />

            <RestockModal
                isOpen={isRestockOpen}
                product={selectedProduct}
                onClose={() => setIsRestockOpen(false)}
                onSuccess={fetchProducts}
            />

            <UseStockModal
                isOpen={isUseOpen}
                product={selectedProduct}
                onClose={() => setIsUseOpen(false)}
                onSuccess={fetchProducts}
            />

            <EditProductModal
                isOpen={isEditOpen}
                product={selectedProduct}
                onClose={() => setIsEditOpen(false)}
                onSuccess={fetchProducts}
            />

            <InventoryHistoryModal
                isOpen={isHistoryOpen}
                onClose={() => setIsHistoryOpen(false)}
            />

            {openActions && (
                <div
                    data-actions-menu
                    className="fixed w-44 rounded-lg border border-gray-200 bg-white shadow-xl z-[80] text-left"
                    style={{ top: openActions.top, left: openActions.left }}
                >
                    {(() => {
                        const actionProduct = products.find((p) => p.id === openActions.id);
                        if (!actionProduct) return null;
                        return (
                            <>
                                <button
                                    className="w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 text-left"
                                    onClick={() => handleOpenDetails(actionProduct)}
                                >
                                    View details
                                </button>
                                {user?.role === 'ADMIN' && actionProduct.isActive !== false && (
                                    <>
                                        <button
                                            className="w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 text-left"
                                            onClick={() => handleOpenEdit(actionProduct)}
                                        >
                                            Edit product
                                        </button>
                                        <button
                                            className="w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 text-left"
                                            onClick={() => handleOpenRestock(actionProduct)}
                                        >
                                            Re-stock
                                        </button>
                                        <button
                                            className="w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 text-left"
                                            onClick={() => handleOpenUse(actionProduct)}
                                        >
                                            Use / remove
                                        </button>
                                        <button
                                            className="w-full px-3 py-2 text-sm text-red-700 hover:bg-red-50 text-left"
                                            onClick={() => handleArchive(actionProduct)}
                                        >
                                            Archive
                                        </button>
                                    </>
                                )}
                                {user?.role === 'ADMIN' && actionProduct.isActive === false && (
                                    <button
                                        className="w-full px-3 py-2 text-sm text-emerald-700 hover:bg-emerald-50 text-left"
                                        onClick={() => handleRestore(actionProduct)}
                                    >
                                        Restore
                                    </button>
                                )}
                            </>
                        );
                    })()}
                </div>
            )}
        </div>
    );
};
