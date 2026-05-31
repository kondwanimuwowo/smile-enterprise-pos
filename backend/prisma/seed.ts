import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
    // Users
    const adminPassword = await bcrypt.hash('admin123', 12);
    const cashierPassword = await bcrypt.hash('cashier123', 12);

    await prisma.user.upsert({
        where: { email: 'admin@smile.co.zm' },
        update: {},
        create: {
            email: 'admin@smile.co.zm',
            passwordHash: adminPassword,
            role: 'ADMIN',
            fullName: 'System Administrator',
            phone: '+260 97 000 0000',
            isActive: true,
        },
    });

    await prisma.user.upsert({
        where: { email: 'cashier@smile.co.zm' },
        update: {},
        create: {
            email: 'cashier@smile.co.zm',
            passwordHash: cashierPassword,
            role: 'CASHIER',
            fullName: 'John Banda',
            phone: '+260 97 111 1111',
            isActive: true,
        },
    });

    // Categories
    const categories = ['Groceries', 'Beverages', 'Snacks', 'Household', 'Personal Care'];

    const categoryRecords = [];
    for (const name of categories) {
        let cat = await prisma.category.findFirst({ where: { name } });
        if (!cat) {
            cat = await prisma.category.create({ data: { name } });
        }
        categoryRecords.push(cat);
    }

    const groc = categoryRecords.find((c) => c.name === 'Groceries')?.id;
    const bev = categoryRecords.find((c) => c.name === 'Beverages')?.id;
    const snacksCat = categoryRecords.find((c) => c.name === 'Snacks')?.id;

    const products = [
        {
            barcode: '1000001',
            sku: 'RICE-5KG',
            name: 'White Rice 5kg',
            unitPrice: 120.0,
            costPrice: 90.0,
            quantity: 25,
            minStockLevel: 5,
            categoryId: groc,
        },
        {
            barcode: '1000002',
            sku: 'COOKING-OIL-2L',
            name: 'Cooking Oil 2L',
            unitPrice: 95.0,
            costPrice: 70.0,
            quantity: 30,
            minStockLevel: 6,
            categoryId: groc,
        },
        {
            barcode: '2000001',
            sku: 'COLA-500',
            name: 'Cola 500ml',
            unitPrice: 12.0,
            costPrice: 8.0,
            quantity: 60,
            minStockLevel: 10,
            categoryId: bev,
        },
        {
            barcode: '3000001',
            sku: 'CHIPS-PLAIN',
            name: 'Potato Chips Plain 50g',
            unitPrice: 8.0,
            costPrice: 5.0,
            quantity: 80,
            minStockLevel: 15,
            categoryId: snacksCat,
        },
    ];

    for (const p of products) {
        await prisma.product.upsert({
            where: { barcode: p.barcode },
            update: {},
            create: p,
        });
    }

    console.log('Seeded admin/cashier users and sample products.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
