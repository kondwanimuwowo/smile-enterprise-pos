import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';

export const MyAccountPage: React.FC = () => {
    const { user, setUser } = useAuthStore();
    const [profile, setProfile] = useState({
        fullName: user?.fullName || '',
        email: user?.email || '',
        phone: user?.phone || '',
    });
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [savingProfile, setSavingProfile] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const hasProfileChanges = useMemo(() => {
        return (
            profile.fullName !== (user?.fullName || '') ||
            profile.email !== (user?.email || '') ||
            profile.phone !== (user?.phone || '')
        );
    }, [profile, user]);

    const handleSaveProfile = async () => {
        if (!user?.id) {
            toast.error('User session not found. Please login again.');
            return;
        }

        if (!profile.fullName.trim() || !profile.email.trim()) {
            toast.error('Full name and email are required.');
            return;
        }

        setSavingProfile(true);
        try {
            const res = await api.put(`/users/${user.id}/profile`, {
                fullName: profile.fullName.trim(),
                email: profile.email.trim(),
                phone: profile.phone.trim() || null,
            });
            const updatedUser = res.data?.data;
            if (updatedUser) {
                setUser(updatedUser);
            }
            toast.success('Profile updated successfully.');
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Failed to update profile.');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async () => {
        if (!user?.id) {
            toast.error('User session not found. Please login again.');
            return;
        }

        if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
            toast.error('Fill in all password fields.');
            return;
        }

        if (passwordForm.newPassword.length < 6) {
            toast.error('New password must be at least 6 characters.');
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            toast.error('New password and confirmation do not match.');
            return;
        }

        setChangingPassword(true);
        try {
            await api.put(`/users/${user.id}/password`, {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
            });
            setPasswordForm({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });
            toast.success('Password changed successfully.');
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Failed to change password.');
        } finally {
            setChangingPassword(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">My Account</h2>
                <p className="text-sm text-gray-500 mt-1">Manage your personal profile and sign-in credentials.</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <Card className="p-5 space-y-4">
                    <h3 className="text-lg font-bold text-gray-800">Profile</h3>
                    <div className="space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                            <Input
                                value={profile.fullName}
                                onChange={(e) => setProfile((prev) => ({ ...prev, fullName: e.target.value }))}
                                placeholder="Your full name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <Input
                                type="email"
                                value={profile.email}
                                onChange={(e) => setProfile((prev) => ({ ...prev, email: e.target.value }))}
                                placeholder="you@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone (Optional)</label>
                            <Input
                                value={profile.phone}
                                onChange={(e) => setProfile((prev) => ({ ...prev, phone: e.target.value }))}
                                placeholder="+260 ..."
                            />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <Button onClick={handleSaveProfile} isLoading={savingProfile} disabled={!hasProfileChanges}>
                            Save Profile
                        </Button>
                    </div>
                </Card>

                <Card className="p-5 space-y-4">
                    <h3 className="text-lg font-bold text-gray-800">Change Password</h3>
                    <div className="space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                            <Input
                                type="password"
                                value={passwordForm.currentPassword}
                                onChange={(e) => setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                                placeholder="Current password"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                            <Input
                                type="password"
                                value={passwordForm.newPassword}
                                onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                                placeholder="At least 6 characters"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                            <Input
                                type="password"
                                value={passwordForm.confirmPassword}
                                onChange={(e) => setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                                placeholder="Repeat new password"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <Button onClick={handleChangePassword} isLoading={changingPassword}>
                            Update Password
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};
