import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient, User } from '@prisma/client';
import { prisma } from '../lib/prisma';

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role?: 'ADMIN' | 'CASHIER' | 'MANAGER';
}

export class AuthService {
    async getLoginProfiles() {
        const users = await prisma.user.findMany({
            where: { isActive: true },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true
            },
            orderBy: [
                { role: 'asc' },
                { fullName: 'asc' }
            ]
        });

        return users;
    }

    async login(credentials: LoginCredentials) {
        const { email, password } = credentials;

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user || !user.isActive) {
            throw new Error('Invalid email or password');
        }

        const isValidPassword = await bcrypt.compare(password, user.passwordHash);

        if (!isValidPassword) {
            throw new Error('Invalid email or password');
        }

        // Update last login (best-effort; ignore storage errors)
        try {
            await prisma.user.update({
                where: { id: user.id },
                data: { lastLogin: new Date() }
            });
        } catch (e) {
            console.warn('Failed to update lastLogin (continuing login):', e);
        }

        // Generate JWT token (valid for 8 hours)
        const token = jwt.sign(
            {
                userId: user.id,
                email: user.email,
                role: user.role,
                fullName: user.fullName
            },
            process.env.JWT_SECRET!,
            { expiresIn: '8h' }
        );

        // Remove password hash from response
        const { passwordHash, ...userWithoutPassword } = user;

        return {
            token,
            user: userWithoutPassword
        };
    }

    async register(userData: RegisterData) {
        const { email, password, ...rest } = userData;

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            throw new Error('User already exists with this email');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                passwordHash: hashedPassword,
                ...rest,
                role: rest.role || 'CASHIER'
            }
        });

        // Generate token
        const token = jwt.sign(
            {
                userId: user.id,
                email: user.email,
                role: user.role,
                fullName: user.fullName
            },
            process.env.JWT_SECRET!,
            { expiresIn: '8h' }
        );

        const { passwordHash, ...userWithoutPassword } = user;

        return {
            token,
            user: userWithoutPassword
        };
    }

    async verifyToken(token: string) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
            return decoded;
        } catch (error) {
            throw new Error('Invalid token');
        }
    }
}
