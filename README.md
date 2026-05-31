# Smile Enterprise POS System (Zambia)

A comprehensive Point of Sale and Inventory Management system designed for Zambian grocery and retail enterprises. Built with a modern tech stack and tailored for local requirements (including 16% ZRA VAT compliance).

## 🚀 Quick Start

### 1. Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### 2. Setup

#### Root Setup
Clone the repository:
```bash
git clone <repository-url>
cd smile-enterprise-pos
```

#### Backend Setup
```bash
cd backend
npm install
```
1. Copy `.env.example` to `.env` and adjust values if needed.
2. Run database migrations (creates `./backend/data/dev.db` SQLite file):
```bash
npx prisma migrate dev
```
3. Seed the database (optional):
```bash
npm run seed
```
4. Start development server:
```bash
npm run dev
```

#### Frontend Setup (New Terminal)
```bash
cd frontend
npm install
npm run dev
```

## 🛠 Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Lucide Icons, Framer Motion.
- **Backend**: Node.js, Express, TypeScript.
- **Database**: SQLite (local) with Prisma ORM.
- **Tools**: Axios (API), date-fns (Date formatting), React Hot Toast (Notifications).

## ✨ Key Features

- **Inventory Management**: Track stock levels, low-stock alerts, and product categories.
- **Point of Sale (POS)**: Fast, intuitive interface for making sales and generating receipts.
- **Reports & Analytics**: Comprehensive financial, sales, and inventory reports with ZRA VAT calculations.
- **User Management**: Role-based access control (Admin/Cashier) with secure password management.
- **Zambian Compliance**: Built-in 16% VAT calculations and ZRA-friendly receipt formats.

## 📁 Project Structure

```text
smile-enterprise-pos/
├── backend/            # Express API & Prisma Schema
│   ├── prisma/         # DB Schema & Migrations
│   └── src/            # Service-oriented architecture
├── frontend/           # React SPA
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # Page-level components
│   │   └── services/   # API abstraction layer
└── documentation/      # User guides and manuals
```

## 📄 Documentation

For detailed operating instructions, hardware setup, and compliance information, please refer to the [User Guide](documentation/USER_GUIDE.md).

## ⚖️ License
Proprietary - Smile Enterprise Ltd.
