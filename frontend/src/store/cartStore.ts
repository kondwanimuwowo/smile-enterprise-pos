import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '../types/product';

interface CartItem {
    product: Product;
    quantity: number;
    totalPrice: number;
}

interface CartState {
    items: CartItem[];
    subtotal: number;
    tax: number;
    total: number;
    taxRate: number;
    vatEnabled: boolean;
    setTaxConfig: (rate: number, enabled: boolean) => void;
    addItem: (product: Product) => void;
    removeItem: (productId: string) => void;
    updateQuantity: (productId: string, quantity: number) => void;
    clearCart: () => void;
    calculateTotals: () => void;
}

const DEFAULT_TAX_RATE = 0.16; // fallback VAT

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            subtotal: 0,
            tax: 0,
            total: 0,
            taxRate: DEFAULT_TAX_RATE,
            vatEnabled: true,

            setTaxConfig: (rate, enabled) => {
                set({ taxRate: rate, vatEnabled: enabled });
                get().calculateTotals();
            },

            addItem: (product: Product) => {
                const { items } = get();
                const existingItem = items.find(item => item.product.id === product.id);

                if (existingItem) {
                    get().updateQuantity(product.id, existingItem.quantity + 1);
                } else {
                    set((state) => ({
                        items: [
                            ...state.items,
                            {
                                product: {
                                    ...product,
                                    unitPrice: Number(product.unitPrice)
                                },
                                quantity: 1,
                                totalPrice: Number(product.unitPrice),
                            },
                        ],
                    }));
                    get().calculateTotals();
                }
            },

            removeItem: (productId: string) => {
                set((state) => ({
                    items: state.items.filter(item => item.product.id !== productId),
                }));
                get().calculateTotals();
            },

            updateQuantity: (productId: string, quantity: number) => {
                if (quantity < 1) {
                    get().removeItem(productId);
                    return;
                }

                set((state) => ({
                    items: state.items.map(item =>
                        item.product.id === productId
                            ? {
                                ...item,
                                quantity,
                                totalPrice: item.product.unitPrice * quantity,
                            }
                            : item
                    ),
                }));
                get().calculateTotals();
            },

            clearCart: () => {
                set({ items: [], subtotal: 0, tax: 0, total: 0 });
            },

            calculateTotals: () => {
                const { items, taxRate, vatEnabled } = get();
                const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
                const tax = vatEnabled ? subtotal * taxRate : 0;
                const total = subtotal + tax;

                set({ subtotal, tax, total });
            },
        }),
        {
            name: 'cart-storage',
        }
    )
);
