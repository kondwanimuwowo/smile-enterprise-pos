import { PrismaClient, Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

// Define types for inputs
interface CreateUserData {
    email: string;
    password: string;
    fullName: string;
    role: 'ADMIN' | 'CASHIER';
    phone?: string;
}

interface UpdateUserData {
    email?: string;
    fullName?: string;
    role?: 'ADMIN' | 'CASHIER';
    password?: string;
    isActive?: boolean;
    phone?: string;
}

export class UserService {
    // Get all users
    async getAllUsers() {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                isActive: true,
                phone: true,
                lastLogin: true,
                createdAt: true,
                updatedAt: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return users;
    }

    // Get user by ID
    async getUserById(id: string) {
        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                isActive: true,
                phone: true,
                lastLogin: true,
                createdAt: true,
                updatedAt: true
            }
        });

        return user;
    }

    // Create new user
    async createUser(data: CreateUserData) {
        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email: data.email }
        });

        if (existingUser) {
            throw new Error('User with this email already exists');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(data.password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                email: data.email,
                passwordHash: hashedPassword,
                fullName: data.fullName,
                role: data.role,
                phone: data.phone,
                isActive: true
            }
        });

        // Return without password hash
        const { passwordHash: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    // Update user
    async updateUser(id: string, data: UpdateUserData) {
        const updateData: any = { ...data };

        // If password is provided, hash it and map to passwordHash
        if (data.password) {
            updateData.passwordHash = await bcrypt.hash(data.password, 10);
            delete updateData.password;
        }

        const user = await prisma.user.update({
            where: { id },
            data: updateData
        });

        const { passwordHash: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    // Delete user (soft delete)
    async deleteUser(id: string) {
        const user = await prisma.user.update({
            where: { id },
            data: { isActive: false }
        });

        const { passwordHash: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    // Login
    async login(data: any) {
        const user = await prisma.user.findUnique({
            where: { email: data.email }
        });

        if (!user || !user.isActive) {
            throw new Error('Invalid credentials');
        }

        const isValidPassword = await bcrypt.compare(data.password, user.passwordHash);

        if (!isValidPassword) {
            throw new Error('Invalid credentials');
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'fallback-secret',
            { expiresIn: '24h' }
        );

        // Update last login
        await prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() }
        });

        const { passwordHash: _, ...userWithoutPassword } = user;

        return {
            user: userWithoutPassword,
            token
        };
    }

    // Change password (authenticated user)
    async changePassword(userId: string, data: any) {
        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user) {
            throw new Error('User not found');
        }

        const isValidPassword = await bcrypt.compare(data.currentPassword, user.passwordHash);

        if (!isValidPassword) {
            throw new Error('Invalid current password');
        }

        const hashedPassword = await bcrypt.hash(data.newPassword, 10);

        await prisma.user.update({
            where: { id: userId },
            data: { passwordHash: hashedPassword }
        });

        return { success: true };
    }

    // Reset password (admin)
    async resetPassword(userId: string, data: any) {
        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user) {
            throw new Error('User not found');
        }

        const hashedPassword = await bcrypt.hash(data.newPassword, 10);

        await prisma.user.update({
            where: { id: userId },
            data: { passwordHash: hashedPassword }
        });

        return { success: true };
    }
}

export const userService = new UserService();
