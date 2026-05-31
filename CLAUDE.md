# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Smile Enterprise POS is an **offline-capable desktop application** (Electron + React + Express) for Zambian grocery/retail. It handles point-of-sale, inventory management, sales reporting, and ZRA VAT compliance (16% default VAT, currency ZMW).

## Development Commands

### Full Stack (from repo root)
```powershell
npm install          # installs root + runs postinstall for backend & frontend
npm run dev          # starts backend + frontend + Electron concurrently
```

### Backend only (from `backend/`)
```powershell
npm run dev          # ts-node src/server.ts — runs on http://localhost:3000
npm run build        # tsc → dist/
npm run seed         # seed the SQLite database
npm run db:backup    # copies dev.db to ../backups/ with a timestamp
npx prisma studio    # opens Prisma Studio GUI
npx prisma migrate dev  # run/create migrations
```

### Frontend only (from `frontend/`)
```powershell
npm run dev          # Vite dev server on http://localhost:5173
npm run build        # tsc + vite build → dist/
npm run lint         # eslint
```

### Building the Electron installer
```powershell
npm run dist         # builds backend then runs electron-builder → dist-electron/
```

## Architecture

### Electron shell (`electron/main.js`)
- In **dev mode**: Electron loads `http://localhost:5173` and expects the backend to already be running separately.
- In **production**: Electron starts the compiled backend (`backend/dist/server.js`) in-process, waits for `/api/health`, then loads the frontend from `frontend/dist/index.html` via `file://`.
- The production database lives in Electron's `userData` path (`smile-pos.db`), not the repo. On first launch it copies the seed DB from `backend/prisma/data/dev.db` and runs `prisma migrate deploy`.
- `electron/preload.js` exists for future IPC; `nodeIntegration` is disabled and `contextIsolation` is enabled.

### Backend (`backend/src/`)
Express + TypeScript + Prisma ORM over SQLite.

**Request flow**: `routes/*.routes.ts` → `middleware/auth.middleware.ts` (JWT verify + active-user check) → `middleware/validate.ts` (Zod schemas) → `controllers/*.controller.ts` → `services/*.service.ts` → Prisma.

| Route prefix | Purpose |
|---|---|
| `/api/auth` | Login/logout, JWT issuance |
| `/api/products` | CRUD + barcode/SKU lookup |
| `/api/categories` | Product categories (hierarchical) |
| `/api/sales` | Create sale (Prisma transaction), list, stats |
| `/api/reports` | Financial/inventory/sales reports |
| `/api/users` | User CRUD (Admin only) |
| `/api/settings` | SystemSetting row (single-row config) |
| `/api/hardware` | Printer/drawer control stubs |

**Auth roles**: `ADMIN` and `CASHIER`. `authorize(...roles)` middleware enforces per-route RBAC.

**Sale transaction** (`services/sales.service.ts`): runs in a Prisma `$transaction` — validates stock, computes VAT, creates `Sale` + `SaleItem` records, atomically decrements product quantities, writes `StockMovement`, then fires receipt printing in the background (non-blocking).

**VAT**: read from `SystemSetting.vatEnabled` / `SystemSetting.taxRate` at sale time. Default 16%.

### Frontend (`frontend/src/`)
React 19 + TypeScript + Vite + Tailwind CSS.

**Routing**: `App.tsx` uses `HashRouter` when running inside Electron (`/electron/i.test(navigator.userAgent)`) and `BrowserRouter` otherwise. Route-level RBAC is enforced in `ProtectedRoute` via the `roles` prop.

**State management** (Zustand with `persist`):
- `authStore` — user + JWT token (persisted to `auth-storage`)
- `cartStore` — POS cart items + totals (persisted to `cart-storage`); VAT config set via `setTaxConfig`
- `settingsStore` — store name, currency, tax config (persisted to `settings-storage`)

**API layer** (`services/api.ts`): single Axios instance with base URL `VITE_API_URL` (defaults to `http://localhost:3000/api`). Interceptors handle:
- Attaching JWT `Authorization` header
- Offline queuing of mutating requests (POST/PUT/DELETE) to `localStorage` under `pending-requests`, flushed on `window online`
- 401 → clear localStorage + redirect to `/login` (uses `#/login` hash form inside Electron)
- Custom `suppressToast` config option to silence non-critical error toasts

**Pages**: Dashboard, PointOfSale, Inventory, StockAlerts, Sales, Reports (ADMIN), Users (ADMIN), Settings (ADMIN), Account, Manual.

### Database schema highlights
- `Product`: has `barcode`, `sku` (both unique), `quantity`, `minStockLevel`, `costPrice`, `unitPrice`
- `Sale` / `SaleItem`: receipt number is unique; `SaleItem.productId` is nullable (product may be deleted)
- `StockMovement`: audit trail for every quantity change; `movementType` e.g. `SALE`, `RESTOCK`
- `SystemSetting`: single row — store name, TPIN, VAT toggle, tax rate, currency, timezone
- `User.role`: plain string, values `ADMIN` | `CASHIER`

## Key Conventions

- Backend responses always follow `{ success: boolean, data?: any, message?: string }`.
- Price arithmetic: Prisma returns `Decimal` — always call `Number(value)` before JS math to avoid silent precision errors.
- The `unitPrice` sent from the frontend in `CreateSaleItem` is **ignored server-side**; the server re-reads price from the database to prevent tampering.
- Environment: backend reads `.env` for `DATABASE_URL`, `JWT_SECRET`, `PORT`. In production Electron sets these on `process.env` directly before requiring the server bundle.
- Receipt printing (`hardware/printer.service.ts`) is currently a stub — `escpos` / `serialport` packages are installed but printing is not yet wired.