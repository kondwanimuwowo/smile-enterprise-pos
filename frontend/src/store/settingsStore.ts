import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

type SettingsState = {
    storeName?: string;
    storeId?: string;
    taxRate: number;
    vatEnabled: boolean;
    currency?: string;
    timezone?: string;
    isLoading: boolean;
    error?: string;
    fetchSettings: () => Promise<void>;
};

const DEFAULT_TAX_RATE = 0.16;

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            storeName: undefined,
            storeId: undefined,
            taxRate: DEFAULT_TAX_RATE,
            vatEnabled: true,
            currency: 'ZMW',
            timezone: 'Africa/Lusaka',
            isLoading: false,
            error: undefined,

            fetchSettings: async () => {
                set({ isLoading: true, error: undefined });
                try {
                    const res = await api.get('/settings', { suppressToast: true });
                    const data = res.data?.data || {};
                    set({
                        storeName: data.storeName,
                        storeId: data.storeId,
                        taxRate: data.taxRate ? Number(data.taxRate) / 100 : DEFAULT_TAX_RATE,
                        vatEnabled: data.vatEnabled ?? true,
                        currency: data.currency || 'ZMW',
                        timezone: data.timezone || 'Africa/Lusaka',
                        isLoading: false,
                    });
                } catch (error: any) {
                    set({
                        isLoading: false,
                        error: error?.response?.data?.message || 'Failed to load settings',
                    });
                }
            },
        }),
        {
            name: 'settings-storage',
            partialize: (state) => ({
                storeName: state.storeName,
                storeId: state.storeId,
                taxRate: state.taxRate,
                vatEnabled: state.vatEnabled,
                currency: state.currency,
                timezone: state.timezone,
            }),
        }
    )
);
