import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Minus, Trash2, Printer, Wallet, ScanLine, X } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useSettingsStore } from '../../store/settingsStore';
import api from '../../services/api';
import { formatCurrency } from '../../utils/format';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import toast from 'react-hot-toast';
import type { Product } from '../../types/product';

export const PointOfSalePage: React.FC = () => {
    const { items, addItem, removeItem, updateQuantity, clearCart, subtotal, tax, total, setTaxConfig } = useCartStore();
    const { taxRate, vatEnabled, fetchSettings } = useSettingsStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [barcodeInput, setBarcodeInput] = useState('');
    const [scanMultiplier, setScanMultiplier] = useState(1);
    const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'MOBILE_MONEY'>('CASH');
    const [amountTendered, setAmountTendered] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [showMobileConfirm, setShowMobileConfirm] = useState(false);
    const [mobileConfirmStep, setMobileConfirmStep] = useState<1 | 2>(1);
    const barcodeRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetchProducts();
        barcodeRef.current?.focus();
        // load tax settings from store (fetch if not present)
        fetchSettings().then(() => {
            setTaxConfig(taxRate, vatEnabled);
        }).catch(() => {
            setTaxConfig(taxRate, vatEnabled);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (searchQuery) {
            const filtered = products.filter(
                (product) =>
                    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    product.barcode.includes(searchQuery)
            );
            setFilteredProducts(filtered);
        } else {
            setFilteredProducts(products.slice(0, 10)); // Limit initial view
        }
    }, [searchQuery, products]);

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'F2') {
                e.preventDefault();
                barcodeRef.current?.focus();
            }
            if (e.key === 'F4') {
                e.preventDefault();
                initiateCheckout();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    });

    useEffect(() => {
        if (paymentMethod !== 'MOBILE_MONEY') {
            setShowMobileConfirm(false);
            setMobileConfirmStep(1);
        }
    }, [paymentMethod]);

    const fetchProducts = async () => {
        try {
            const response = await api.get('/products');
            setProducts(response.data.data);
        } catch (error) {
            console.error('Failed to fetch products:', error);
        }
    };

    const handleBarcodeSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!barcodeInput.trim()) return;

        try {
            const response = await api.get(`/products/barcode/${barcodeInput}`);
            const product = response.data.data;
            const qtyToAdd = Math.max(1, scanMultiplier || 1);
            for (let i = 0; i < qtyToAdd; i++) {
                addItem(product);
            }
            setBarcodeInput('');
            setScanMultiplier(1);
            toast.success(`Added ${product.name}`);
            barcodeRef.current?.focus();
        } catch (error: any) {
            console.error('Product not found:', error);
            const message = error.response?.data?.message || 'Product not found';
            toast.error(message);
        }
    };

    const handleCheckout = async () => {
        if (items.length === 0 || isProcessing) return;

        setIsProcessing(true);
        const soldProductIds = items.map((item) => item.product.id);
        try {
            const saleData = {
                items: items.map(item => ({
                    productId: item.product.id,
                    quantity: item.quantity,
                    unitPrice: item.product.unitPrice
                })),
                paymentMethod,
                amountTendered: parseFloat(amountTendered) || total,
                notes: ''
            };

            const response = await api.post('/sales', saleData);

            // Try to open drawer (non-blocking, hardware may not be configured)
            if (paymentMethod === 'CASH') {
                try {
                    await api.post('/hardware/open-drawer');
                } catch (hwErr: any) {
                    // 501 means hardware not configured - ignore silently
                    if (hwErr.response?.status !== 501) {
                        console.warn('Cash drawer open failed:', hwErr);
                    }
                }
            }

            toast.success(`Sale completed! Receipt #${response.data.data.receiptNumber}`);

            // Refresh products to reflect new stock levels
            await fetchProducts();

            // Low stock notification post-sale (only for items in this sale)
            try {
                const lowRes = await api.get('/products/low-stock');
                const lowItems = lowRes.data.data || [];
                const lowForSale = lowItems.filter((p: any) => soldProductIds.includes(p.id));
                if (lowForSale.length) {
                    toast(() => (
                        <div className="text-sm">
                            <p className="font-semibold mb-1">Low stock alerts</p>
                            <ul className="list-disc list-inside space-y-0.5">
                                {lowForSale.slice(0, 3).map((p: any) => (
                                    <li key={p.id}>{p.name}: {p.quantity} left</li>
                                ))}
                                {lowForSale.length > 3 && <li>and more...</li>}
                            </ul>
                        </div>
                    ), { duration: 5000 });
                }
            } catch (e) {
                console.warn('Low stock fetch after sale failed', e);
            }

            clearCart();
            setAmountTendered('');
            setBarcodeInput('');
            barcodeRef.current?.focus();
        } catch (error) {
            console.error('Checkout failed:', error);
            toast.error('Checkout failed. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    };

    const initiateCheckout = () => {
        if (items.length === 0 || isProcessing) return;
        if (paymentMethod === 'MOBILE_MONEY') {
            setMobileConfirmStep(1);
            setShowMobileConfirm(true);
            return;
        }
        void handleCheckout();
    };

    const calculateChange = () => {
        const tendered = parseFloat(amountTendered) || 0;
        return tendered >= total ? (tendered - total).toFixed(2) : '0.00';
    };

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6">
            {/* Left Panel - Product Search & Grid */}
            <div className="flex-1 flex flex-col min-w-0 gap-4">
                <Card className="p-4 flex flex-col md:flex-row gap-4 items-center bg-white/95 backdrop-blur sticky top-0 z-20 shadow-sm border-0">
                    <form onSubmit={handleBarcodeSubmit} className="flex-1 w-full md:w-auto flex gap-2">
                        <div className="flex-1">
                            <Input
                                ref={barcodeRef}
                                value={barcodeInput}
                                onChange={(e) => setBarcodeInput(e.target.value)}
                                placeholder="Scan barcode..."
                                icon={<ScanLine className="w-4 h-4" />}
                                className="bg-gray-50 border-gray-300"
                            />
                        </div>
                        <Button type="submit" variant="secondary">
                            <Plus className="w-4 h-4 mr-1" />
                            Add
                        </Button>
                    </form>
                    <div className="w-full md:w-64">
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search products..."
                            icon={<Search className="w-4 h-4" />}
                            className="bg-gray-50 border-gray-300"
                        />
                    </div>
                    <div className="w-full md:w-28">
                        <Input
                            type="number"
                            value={scanMultiplier}
                            onChange={(e) => setScanMultiplier(Math.max(1, parseInt(e.target.value, 10) || 1))}
                            placeholder="x1"
                            className="bg-gray-50 border-gray-300"
                            icon={<span className="text-gray-400 pl-1 text-xs">x</span>}
                        />
                    </div>
                </Card>

                <div className="flex-1 overflow-y-auto pr-2">
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {filteredProducts.map((product) => (
                            <Card
                                key={product.id}
                                className="p-4 cursor-pointer hover:border-brand-300 hover:shadow-md group transition-all"
                                onClick={() => addItem(product)}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <Badge variant="outline" className="text-[10px] bg-gray-50 group-hover:bg-brand-50 group-hover:text-brand-600 border-transparent">{product.barcode}</Badge>
                                </div>
                                <h3 className="font-semibold text-gray-800 mb-1 truncate group-hover:text-brand-700">{product.name}</h3>
                                <div className="flex items-end justify-between mt-3">
                                    <span className="text-lg font-bold text-gray-900">
                                        {formatCurrency(product.unitPrice)}
                                    </span>
                                    <span className="text-xs text-gray-500 font-medium">{product.quantity} left</span>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Panel - Cart & Checkout */}
            <Card className="w-full md:w-96 flex flex-col h-full border-0 shadow-lg ring-1 ring-gray-200">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50/50 rounded-t-xl">
                    <h2 className="font-bold text-gray-800 flex items-center gap-2">
                        <Wallet className="w-5 h-5 text-brand-600" />
                        Current Sale
                    </h2>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearCart}
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        disabled={items.length === 0}
                    >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Clear
                    </Button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                                <ScanLine className="w-8 h-8 opacity-50" />
                            </div>
                            <p>Cart is empty</p>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.product.id} className="flex gap-3 p-3 bg-gray-50/50 rounded-xl border border-gray-200 group hover:border-brand-200 transition-colors">
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-gray-900 truncate">{item.product.name}</p>
                                    <p className="text-sm text-gray-500">{formatCurrency(item.product.unitPrice)}</p>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <p className="font-bold text-brand-600">{formatCurrency(item.totalPrice)}</p>
                                    <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-300 p-0.5">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); updateQuantity(item.product.id, item.quantity - 1); }}
                                            className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 rounded text-gray-600"
                                        >
                                            <Minus className="w-3 h-3" />
                                        </button>
                                        <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); updateQuantity(item.product.id, item.quantity + 1); }}
                                            className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 rounded text-gray-600"
                                        >
                                            <Plus className="w-3 h-3" />
                                        </button>
                                    </div>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); removeItem(item.product.id); }}
                                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-4 bg-gray-50 border-t border-gray-200 rounded-b-xl">
                    <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-sm text-gray-600">
                            <span>Subtotal</span>
                            <span>{formatCurrency(subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600">
                            <span>Tax (16%)</span>
                            <span>{formatCurrency(tax)}</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t border-gray-300">
                            <span>Total</span>
                            <span className="text-brand-600">{formatCurrency(total)}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-4">
                        {(['CASH', 'MOBILE_MONEY'] as const).map((method) => (
                            <button
                                key={method}
                                onClick={() => setPaymentMethod(method)}
                                className={`p-2 rounded-lg text-xs font-medium border transition-all ${paymentMethod === method
                                    ? 'bg-brand-50 border-brand-500 text-brand-700 ring-1 ring-brand-500'
                                    : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                {method.replace('_', ' ')}
                            </button>
                        ))}
                    </div>

                    {paymentMethod === 'CASH' && (
                        <div className="mb-4">
                            <Input
                                type="number"
                                value={amountTendered}
                                onChange={(e) => setAmountTendered(e.target.value)}
                                placeholder="Amount Tendered"
                                className="text-right font-medium"
                                icon={<span className="text-gray-400 pl-1 text-xs">ZMW</span>}
                            />
                            {amountTendered && parseFloat(amountTendered) < total && (
                                <p className="text-xs text-red-500 mt-1">Insufficient amount</p>
                            )}
                            {amountTendered && parseFloat(amountTendered) >= total && (
                                <div className="mt-2 flex justify-between text-sm font-medium bg-green-50 text-green-700 p-2 rounded">
                                    <span>Change Due:</span>
                                    <span>{formatCurrency(parseFloat(calculateChange()))}</span>
                                </div>
                            )}
                        </div>
                    )}

                    <Button
                        className="w-full h-12 text-lg shadow-lg shadow-brand-500/20"
                        onClick={initiateCheckout}
                        isLoading={isProcessing}
                        disabled={items.length === 0 || (paymentMethod === 'CASH' && parseFloat(amountTendered || '0') < total)}
                    >
                        {!isProcessing && <Printer className="w-5 h-5 mr-2" />}
                        Checkout
                    </Button>
                </div>
            </Card>

            {showMobileConfirm && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <Card className="w-full max-w-md p-6 border border-gray-200 shadow-2xl">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Mobile Money Confirmation</h3>
                        <p className="text-sm text-gray-600 mb-5">
                            Total due: <span className="font-semibold text-gray-900">{formatCurrency(total)}</span>
                        </p>

                        {mobileConfirmStep === 1 ? (
                            <div className="space-y-4">
                                <p className="text-sm text-gray-700">Step 1: Confirm the customer has completed the mobile money payment.</p>
                                <div className="flex gap-3">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="flex-1"
                                        onClick={() => {
                                            setShowMobileConfirm(false);
                                            setMobileConfirmStep(1);
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="button"
                                        className="flex-1"
                                        onClick={() => setMobileConfirmStep(2)}
                                    >
                                        Payment Received
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <p className="text-sm text-gray-700">Step 2: Final confirmation to complete this sale.</p>
                                <div className="flex gap-3">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="flex-1"
                                        onClick={() => setMobileConfirmStep(1)}
                                    >
                                        Back
                                    </Button>
                                    <Button
                                        type="button"
                                        className="flex-1"
                                        onClick={async () => {
                                            setShowMobileConfirm(false);
                                            setMobileConfirmStep(1);
                                            await handleCheckout();
                                        }}
                                    >
                                        Confirm & Checkout
                                    </Button>
                                </div>
                            </div>
                        )}
                    </Card>
                </div>
            )}
        </div>
    );
};
