import React from 'react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <Card className="p-5 space-y-2">
        <h3 className="text-lg font-bold text-gray-800">{title}</h3>
        <div className="text-sm text-gray-700 leading-relaxed space-y-2">{children}</div>
    </Card>
);

export const ManualPage: React.FC = () => {
    return (
        <div className="space-y-4 max-w-5xl">
            <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-gray-900">Smile POS & Inventory Manual</h1>
                <Badge variant="success">v1.0.0</Badge>
            </div>

            <Section title="Daily Basics">
                <ul className="list-disc list-inside space-y-1">
                    <li><strong>Login:</strong> Admin or Cashier accounts. 5 failed attempts lock for 5 minutes. Auto-logout after 30 minutes idle.</li>
                    <li><strong>Going online/offline:</strong> Header shows status. Offline sales/adjustments queue and retry when back online.</li>
                    <li><strong>Backups:</strong> Database lives in %APPDATA%/smile-enterprise-pos/smile-pos.db. Use Backup in Settings or copy the file for a manual backup.</li>
                </ul>
            </Section>

            <Section title="Point of Sale (POS)">
                <ul className="list-disc list-inside space-y-1">
                    <li><strong>Scan to add:</strong> Scan a barcode to add 1 unit. Repeated scans keep adding.</li>
                    <li><strong>Scan multiplier:</strong> Set the “x” field (e.g., 5) then scan once to add 5 units; it resets to 1 after.</li>
                    <li><strong>Quantity edits:</strong> You can still +/– on the cart line. F2 focuses the barcode box; F4 triggers checkout.</li>
                    <li><strong>Payments:</strong> Choose CASH/CARD/MOBILE. Enter amount tendered for cash to see change.</li>
                    <li><strong>Receipts:</strong> Checkout triggers open-drawer call (stub if hardware not connected). Reprint from Sales history.</li>
                </ul>
            </Section>

            <Section title="Inventory Management">
                <ul className="list-disc list-inside space-y-1">
                    <li><strong>Add product:</strong> Barcode autofocus; select a category from the dropdown or add a new one inline. Initial quantity is allowed here.</li>
                    <li><strong>Product details:</strong> Read-only view. Actions: Re-Stock, Use/Remove, Edit (admin), Archive/Restore (admin).</li>
                    <li><strong>Edit:</strong> Prices, names, category, thresholds. Quantity is read-only—use Re-Stock/Use to change stock.</li>
                    <li><strong>Archive:</strong> Hides a product from POS/inventory but keeps history. Restore anytime.</li>
                    <li><strong>Categories:</strong> Managed via the dropdown add; avoids typos.</li>
                </ul>
            </Section>

            <Section title="Stock Changes (Admin)">
                <ul className="list-disc list-inside space-y-1">
                    <li><strong>Restock:</strong> Scan/enter the product barcode once, enter quantity (defaults to 1). Optional supplier and reference note. Auto-submits when barcode matches and quantity is greater than zero.</li>
                    <li><strong>Use/Remove:</strong> Enter quantity and a required reason (Damaged/Expired/Sample/etc.).</li>
                    <li><strong>History:</strong> Inventory History shows all movements with filters (type, date) and CSV export.</li>
                    <li><strong>Price change audit:</strong> All price edits are logged with old→new values and user.</li>
                </ul>
            </Section>

            <Section title="Reports & Alerts">
                <ul className="list-disc list-inside space-y-1">
                    <li><strong>Dashboard:</strong> Quick stats, low-stock count.</li>
                    <li><strong>Low stock:</strong> Alerts badge in header; toast after checkout if sold items drop below min.</li>
                    <li><strong>Reports:</strong> Sales, inventory, financial (admin only).</li>
                </ul>
            </Section>

            <Section title="Offline & Recovery">
                <ul className="list-disc list-inside space-y-1">
                    <li><strong>Queued requests:</strong> If offline, POST/PUT/DELETE queue locally and auto-retry when online.</li>
                    <li><strong>DB health:</strong> SQLite file is single-user; avoid killing the app during writes. Keep regular backups.</li>
                </ul>
            </Section>

            <Section title="Security & Access">
                <ul className="list-disc list-inside space-y-1">
                    <li>Roles: Admin (full), Cashier (POS, inventory view, sales view, no settings/users).</li>
                    <li>Login lockout after 5 failed attempts for 5 minutes; idle auto-logout after 30 minutes.</li>
                </ul>
            </Section>

            <Section title="Common How-Tos">
                <ul className="list-disc list-inside space-y-1">
                    <li><strong>Sell a case fast:</strong> Set scan multiplier to pack size, scan once.</li>
                    <li><strong>Restock 20 items:</strong> Open Restock, scan barcode once, set quantity 20, optional supplier/reference, submit.</li>
                    <li><strong>Fix a wrong price:</strong> Open product → Edit → change price (audited) → Save.</li>
                    <li><strong>See who changed stock:</strong> Inventory History (admin) → filter by date/type → CSV if needed.</li>
                    <li><strong>Reprint receipt:</strong> Sales → click a row → modal → Reprint.</li>
                </ul>
            </Section>

            <Section title="Troubleshooting">
                <ul className="list-disc list-inside space-y-1">
                    <li>404 on hardware: hardware endpoints are stubbed until devices are connected/configured.</li>
                    <li>Cannot login: wait 5 minutes if you hit lockout; or contact admin to reset password.</li>
                    <li>No products showing: ensure you’re logged in; check if product is archived.</li>
                    <li>Offline banner: you can keep working; queued actions will retry when online.</li>
                </ul>
            </Section>
        </div>
    );
};
