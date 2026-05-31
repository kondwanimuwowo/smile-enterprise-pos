import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Store, Printer, Users, Database, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../services/api';

interface SettingsData {
    storeName: string;
    storeId: string;
    address: string;
    tpin: string;
    taxRate: number;
    vatEnabled: boolean;
    currency: string;
    timezone: string;
}

export const SettingsPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'general' | 'hardware' | 'users' | 'backup'>('general');
    const [isTestingHardware, setIsTestingHardware] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [settings, setSettings] = useState<SettingsData>({
        storeName: '',
        storeId: '',
        address: '',
        tpin: '',
        taxRate: 16,
        vatEnabled: true,
        currency: 'ZMW',
        timezone: 'Africa/Lusaka'
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await api.get('/settings');
            const data = response.data.data || {};
            setSettings((prev) => ({
                ...prev,
                // Ensure string fields default to empty strings (not null) for controlled inputs
                storeName: data.storeName ?? prev.storeName ?? '',
                storeId: data.storeId ?? prev.storeId ?? '',
                address: data.address ?? prev.address ?? '',
                tpin: data.tpin ?? prev.tpin ?? '',
                currency: data.currency ?? prev.currency ?? 'ZMW',
                timezone: data.timezone ?? prev.timezone ?? 'Africa/Lusaka',
                taxRate: data.taxRate != null ? Number(data.taxRate) : prev.taxRate,
                vatEnabled: data.vatEnabled ?? prev.vatEnabled,
            }));
        } catch (error) {
            console.error('Failed to fetch settings:', error);
            toast.error('Failed to load settings');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveSettings = async () => {
        try {
            await api.put('/settings', settings);
            toast.success('Settings saved successfully');
        } catch (error) {
            console.error('Failed to save settings:', error);
            toast.error('Failed to save settings');
        }
    };

    const handleHardwareTest = async (type: 'printer' | 'drawer') => {
        setIsTestingHardware(true);
        try {
            const endpoint = type === 'printer' ? '/hardware/print-test' : '/hardware/open-drawer';
            const res = await api.post(endpoint);
            if (res.data?.success) {
                toast.success(res.data.message || (type === 'printer' ? 'Test receipt printed.' : 'Cash drawer opened.'));
            } else {
                toast.error(res.data?.message || 'Hardware action failed.');
            }
        } catch (error: any) {
            const msg = error.response?.data?.message || 'Hardware not configured. Please connect the device.';
            toast.error(msg);
        } finally {
            setIsTestingHardware(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">System Settings</h2>
                <Button variant="outline" size="sm" onClick={() => toast('Use Backup & Data tab to export/import your local database.')}>
                    <Database className="w-4 h-4 mr-2" />
                    Backup Help
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Navigation Sidebar */}
                <div className="space-y-2">
                    <Button
                        variant={activeTab === 'general' ? 'primary' : 'ghost'}
                        className="w-full justify-start shadow-none"
                        onClick={() => setActiveTab('general')}
                    >
                        <Store className="w-4 h-4 mr-2" />
                        General
                    </Button>
                    <Button
                        variant={activeTab === 'hardware' ? 'primary' : 'ghost'}
                        className="w-full justify-start shadow-none"
                        onClick={() => setActiveTab('hardware')}
                    >
                        <Printer className="w-4 h-4 mr-2" />
                        Hardware
                    </Button>
                    <Button
                        variant={activeTab === 'users' ? 'primary' : 'ghost'}
                        className="w-full justify-start shadow-none"
                        onClick={() => setActiveTab('users')}
                    >
                        <Users className="w-4 h-4 mr-2" />
                        Users & Roles
                    </Button>
                    <Button
                        variant={activeTab === 'backup' ? 'primary' : 'ghost'}
                        className="w-full justify-start shadow-none"
                        onClick={() => setActiveTab('backup')}
                    >
                        <Database className="w-4 h-4 mr-2" />
                        Backup & Data
                    </Button>
                </div>

                {/* Content Area */}
                <div className="md:col-span-3">
                    {activeTab === 'general' && (
                        <div className="space-y-6">
                            <Card className="p-6">
                                <h3 className="text-lg font-bold text-gray-800 mb-4">Store Information</h3>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Store Name</label>
                                            <Input
                                                value={settings.storeName}
                                                onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Store ID</label>
                                            <Input
                                                value={settings.storeId}
                                                onChange={(e) => setSettings({ ...settings, storeId: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                        <Input
                                            value={settings.address}
                                            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Tax PIN (TPIN)</label>
                                            <Input
                                                value={settings.tpin}
                                                onChange={(e) => setSettings({ ...settings, tpin: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-gray-700">VAT</label>
                                            <div className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 bg-gray-50">
                                                <button
                                                    type="button"
                                                    onClick={() => setSettings({ ...settings, vatEnabled: !settings.vatEnabled })}
                                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.vatEnabled ? 'bg-brand-600' : 'bg-gray-300'}`}
                                                >
                                                    <span
                                                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${settings.vatEnabled ? 'translate-x-5' : 'translate-x-1'}`}
                                                    />
                                                </button>
                                                <div>
                                                    <p className="text-sm font-semibold text-gray-900">{settings.vatEnabled ? 'Enabled' : 'Disabled'}</p>
                                                    <p className="text-xs text-gray-500">Show & apply VAT in POS totals.</p>
                                                </div>
                                            </div>
                                            {settings.vatEnabled && (
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-600 mb-1">VAT Rate (%)</label>
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        step={0.01}
                                                        value={settings.taxRate}
                                                        onChange={(e) => setSettings({ ...settings, taxRate: parseFloat(e.target.value) || 0 })}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-6 flex justify-end">
                                    <Button onClick={handleSaveSettings} disabled={isLoading}>
                                        {isLoading ? 'Saving...' : 'Save Changes'}
                                    </Button>
                                </div>
                            </Card>

                            <Card className="p-6">
                                <h3 className="text-lg font-bold text-gray-800 mb-4">Regional Configurations</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                                        <div>
                                            <p className="font-semibold text-gray-900">Currency</p>
                                            <p className="text-sm text-gray-500">Zambian Kwacha (ZMW)</p>
                                        </div>
                                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                        <div>
                                            <p className="font-semibold text-gray-900">Timezone</p>
                                            <p className="text-sm text-gray-500">Africa/Lusaka (GMT+2)</p>
                                        </div>
                                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                                    </div>
                                </div>
                            </Card>
                        </div>
                    )}

                    {activeTab === 'hardware' && (
                        <div className="space-y-6">
                            <Card className="p-6">
                                <h3 className="text-lg font-bold text-gray-800 mb-4">Device Management</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-blue-50 rounded-lg">
                                                <Printer className="w-6 h-6 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">Thermal Receipt Printer</p>
                                                <p className="text-sm text-emerald-600 flex items-center gap-1">
                                                    <CheckCircle className="w-3 h-3" /> Click Test Print to verify status
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleHardwareTest('printer')}
                                            disabled={isTestingHardware}
                                        >
                                            Test Print
                                        </Button>
                                    </div>

                                    <div className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-amber-50 rounded-lg">
                                                <Store className="w-6 h-6 text-amber-600" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">Cash Drawer</p>
                                                <p className="text-sm text-emerald-600 flex items-center gap-1">
                                                    <CheckCircle className="w-3 h-3" /> Click Open Drawer to verify status
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleHardwareTest('drawer')}
                                            disabled={isTestingHardware}
                                        >
                                            Open Drawer
                                        </Button>
                                    </div>
                                </div>
                            </Card>

                            <Card className="p-6 bg-blue-50 border-blue-100">
                                <div className="flex gap-4">
                                    <AlertCircle className="w-6 h-6 text-blue-600 shrink-0" />
                                    <div>
                                        <h4 className="font-bold text-blue-900">Hardware Integration Tip</h4>
                                        <p className="text-sm text-blue-800 mt-1">
                                            Ensure your receipt printer is set as the default system printer for automatic receipt printing.
                                            For cash drawers, verify they are correctly plugged into the DK port of your printer.
                                        </p>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    )}

                    {activeTab === 'users' && (
                        <Card className="p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">User Roles & Permissions</h3>
                            <div className="space-y-4">
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-bold text-gray-900">Administrator</span>
                                        <Badge variant="default">Full Access</Badge>
                                    </div>
                                    <p className="text-sm text-gray-500">Full system access, reports, user management, and settings configuration.</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-bold text-gray-900">Cashier</span>
                                        <Badge variant="outline">Restricted</Badge>
                                    </div>
                                    <p className="text-sm text-gray-500">Sales processing, inventory viewing, and receipt reprinting only.</p>
                                </div>
                            </div>
                            <div className="mt-6">
                                <Button variant="outline" className="w-full" onClick={() => {
                                    const isElectron = /electron/i.test(navigator.userAgent);
                                    if (isElectron) {
                                        window.location.hash = '#/users';
                                    } else {
                                        window.location.href = '/users';
                                    }
                                }}>
                                    Go to User Management
                                </Button>
                            </div>
                        </Card>
                    )}

                    {activeTab === 'backup' && (
                        <Card className="p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Data Management</h3>
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-bold text-gray-900">Manual Backups</p>
                                        <p className="text-sm text-gray-500">Export your local database file and keep secure copies.</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-12 h-6 bg-gray-300 rounded-full relative">
                                            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-gray-200 flex gap-4">
                                    <Button className="flex-1" onClick={() => toast('Database export/import actions can be wired to your preferred backup location.')}>
                                        Export Database
                                    </Button>
                                    <Button variant="outline" className="flex-1" onClick={() => toast('Import workflow can be enabled once backup location/process is finalized.')}>
                                        Import Data
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};

// Internal Badge and BadgeProps to avoid missing imports in this specific file if they aren't globally available
const Badge: React.FC<{ children: React.ReactNode; variant?: 'default' | 'outline' }> = ({ children, variant = 'default' }) => (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${variant === 'default' ? 'bg-brand-100 text-brand-700' : 'border border-gray-200 text-gray-600'
        }`}>
        {children}
    </span>
);
