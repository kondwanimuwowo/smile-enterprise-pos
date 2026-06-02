import { Router } from 'express';
import { userService } from '../services/user.service';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import {
    createUserSchema,
    updateUserSchema,
    updateProfileSchema,
    changePasswordSchema,
    resetPasswordSchema,
} from '../schemas/user.schema';
import { writeAuditLog } from '../utils/audit';

const router = Router();

// Get all users (admin only)
router.get('/', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const users = await userService.getAllUsers();

        res.json({
            success: true,
            data: users
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch users',
        });
    }
});

// Get user by ID (admin only)
router.get('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const user = await userService.getUserById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: user
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user',
        });
    }
});

// Create new user (admin only)
router.post('/', authenticate, authorize('ADMIN'), validate(createUserSchema), async (req, res) => {
    try {
        const { email, password, fullName, role } = req.body;

        const user = await userService.createUser({
            email,
            password,
            fullName,
            role
        });

        writeAuditLog({
            userId: req.user.id,
            action: 'USER_CREATED',
            entityType: 'USER',
            entityId: user.id,
            newValues: { email, fullName, role },
            ipAddress: req.ip,
        });

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: user
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create user',
        });
    }
});

// Update user (admin only)
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateUserSchema), async (req, res) => {
    try {
        const { id } = req.params;
        const { email, fullName, role, isActive } = req.body;

        const user = await userService.updateUser(id, {
            email,
            fullName,
            role,
            isActive
        });

        writeAuditLog({
            userId: req.user.id,
            action: 'USER_UPDATED',
            entityType: 'USER',
            entityId: id,
            newValues: { email, fullName, role, isActive },
            ipAddress: req.ip,
        });

        res.json({
            success: true,
            message: 'User updated successfully',
            data: user
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to update user',
        });
    }
});

// Update own profile (or admin can update any profile basics)
router.put('/:id/profile', authenticate, validate(updateProfileSchema), async (req, res) => {
    try {
        const { id } = req.params;
        const { email, fullName, phone } = req.body;

        if (req.user?.id !== id && req.user?.role !== 'ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'You can only update your own profile'
            });
        }

        const user = await userService.updateUser(id, {
            email,
            fullName,
            phone
        });

        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: user
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to update profile',
        });
    }
});

// Delete user (admin only)
router.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;

        // Prevent deleting yourself
        if (req.user?.id === id) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own account'
            });
        }

        const user = await userService.deleteUser(id);

        writeAuditLog({
            userId: req.user.id,
            action: 'USER_DEACTIVATED',
            entityType: 'USER',
            entityId: id,
            ipAddress: req.ip,
        });

        res.json({
            success: true,
            message: 'User deleted successfully',
            data: user
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete user',
        });
    }
});

// Change password (authenticated users can change their own password)
router.put('/:id/password', authenticate, validate(changePasswordSchema), async (req, res) => {
    try {
        const { id } = req.params;
        const { currentPassword, newPassword } = req.body;

        if (req.user?.id !== id && req.user?.role !== 'ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'You can only change your own password'
            });
        }

        await userService.changePassword(id, { currentPassword, newPassword });

        writeAuditLog({
            userId: req.user.id,
            action: 'PASSWORD_CHANGED',
            entityType: 'USER',
            entityId: id,
            ipAddress: req.ip,
        });

        res.json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to change password',
        });
    }
});

// Reset password (admin only)
router.post('/:id/reset-password', authenticate, authorize('ADMIN'), validate(resetPasswordSchema), async (req, res) => {
    try {
        const { id } = req.params;
        const { newPassword } = req.body;

        await userService.resetPassword(id, { newPassword });

        writeAuditLog({
            userId: req.user.id,
            action: 'PASSWORD_RESET',
            entityType: 'USER',
            entityId: id,
            ipAddress: req.ip,
        });

        res.json({
            success: true,
            message: 'Password reset successfully'
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Failed to reset password',
        });
    }
});

export default router;
