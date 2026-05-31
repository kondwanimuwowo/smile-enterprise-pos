import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { ShoppingBag, Lock, ArrowLeft, UserCircle2 } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { authService, type LoginProfile } from '../../services/auth';

export const Login: React.FC = () => {
    const { login, isLoading, error, clearError, user } = useAuthStore();
    const navigate = useNavigate();
    const [profiles, setProfiles] = useState<LoginProfile[]>([]);
    const [selectedProfile, setSelectedProfile] = useState<LoginProfile | null>(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [profilesLoading, setProfilesLoading] = useState(true);
    const [useManualLogin, setUseManualLogin] = useState(false);

    useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
        clearError();
    }, [user, navigate, clearError]);

    useEffect(() => {
        const fetchProfiles = async () => {
            setProfilesLoading(true);
            try {
                const res = await authService.getLoginProfiles();
                const list = res.data || [];
                setProfiles(list);
                if (!list.length) {
                    setUseManualLogin(true);
                }
            } catch {
                setProfiles([]);
                setUseManualLogin(true);
            } finally {
                setProfilesLoading(false);
            }
        };

        fetchProfiles();
    }, []);

    const selectedInitial = useMemo(
        () => selectedProfile?.fullName?.trim()?.charAt(0)?.toUpperCase() || '?',
        [selectedProfile]
    );

    const onSubmit = async () => {
        const loginEmail = selectedProfile?.email || email;
        if (!loginEmail || !password) {
            return;
        }

        try {
            await login(loginEmail, password);
            navigate('/dashboard');
        } catch {
            // Error is handled in store
        }
    };

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_15%_20%,#dbeafe_0%,transparent_40%),radial-gradient(circle_at_85%_10%,#e0e7ff_0%,transparent_35%),linear-gradient(160deg,#f8fafc_0%,#e5e7eb_100%)] flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-[18%] -right-[8%] w-[46%] h-[46%] bg-brand-200/30 rounded-full blur-3xl"></div>
                <div className="absolute top-[24%] -left-[12%] w-[38%] h-[38%] bg-blue-200/25 rounded-full blur-3xl"></div>
            </div>

            <Card className="max-w-4xl w-full p-8 shadow-2xl shadow-slate-900/10 relative z-10 animate-fade-in border-white/60 bg-white/85 backdrop-blur-xl">
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-6">
                        <div className="bg-gradient-to-br from-brand-500 to-brand-600 p-4 rounded-2xl shadow-lg shadow-brand-500/20 transform rotate-[-5deg]">
                            <ShoppingBag className="w-8 h-8 text-white" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Smile Enterprise</h1>
                    <p className="text-gray-500 font-medium">Sign in to continue</p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 mb-6">
                        <span className="block w-1.5 h-1.5 rounded-full bg-red-600"></span>
                        {error}
                    </div>
                )}

                {!selectedProfile && !useManualLogin ? (
                    <div>
                        <p className="text-sm text-gray-500 mb-4 text-center">Select your account</p>
                        {profilesLoading ? (
                            <div className="text-sm text-gray-500 text-center py-8">Loading accounts...</div>
                        ) : profiles.length === 0 ? (
                            <div className="text-sm text-gray-500 text-center py-8">
                                No active account cards found.
                                <button
                                    type="button"
                                    onClick={() => setUseManualLogin(true)}
                                    className="ml-2 text-brand-600 hover:text-brand-700"
                                >
                                    Use email login
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {profiles.map((profile) => (
                                    <button
                                        key={profile.id}
                                        type="button"
                                        onClick={() => {
                                            clearError();
                                            setPassword('');
                                            setSelectedProfile(profile);
                                        }}
                                        className="text-left p-4 rounded-2xl border border-gray-200/90 bg-gradient-to-b from-white to-gray-50/40 hover:from-brand-50/40 hover:to-white hover:border-brand-300 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-100/60"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-100 to-brand-50 text-brand-700 border border-brand-200 flex items-center justify-center font-bold shadow-sm">
                                                {profile.fullName?.charAt(0)?.toUpperCase() || <UserCircle2 className="w-5 h-5" />}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-gray-900 truncate">{profile.fullName}</p>
                                                <span className="inline-flex mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600 capitalize">
                                                    {profile.role.toLowerCase()}
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                        {!profilesLoading && profiles.length > 0 && (
                            <div className="mt-4 text-center">
                                <button
                                    type="button"
                                    onClick={() => setUseManualLogin(true)}
                                    className="text-sm text-gray-500 hover:text-gray-700"
                                >
                                    Sign in with email instead
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            onSubmit();
                        }}
                        className="max-w-md mx-auto space-y-5"
                    >
                        <button
                            type="button"
                            onClick={() => {
                                clearError();
                                setPassword('');
                                if (selectedProfile) {
                                    setSelectedProfile(null);
                                } else {
                                    setUseManualLogin(false);
                                }
                            }}
                            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back
                        </button>

                        {selectedProfile ? (
                            <div className="p-4 border border-brand-100 rounded-2xl bg-gradient-to-r from-brand-50/70 to-white flex items-center gap-3 shadow-sm">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-100 to-brand-50 text-brand-700 border border-brand-200 flex items-center justify-center font-bold">
                                    {selectedInitial}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-gray-900 truncate">{selectedProfile.fullName}</p>
                                    <p className="text-xs text-gray-500 truncate">{selectedProfile.email}</p>
                                </div>
                            </div>
                        ) : (
                            <Input
                                type="email"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="h-12"
                                autoFocus
                            />
                        )}

                        <Input
                            type="password"
                            icon={<Lock className="w-5 h-5" />}
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="h-12"
                            autoFocus={!!selectedProfile}
                        />

                        <Button
                            type="submit"
                            isLoading={isLoading}
                            className="w-full h-12 text-base font-semibold shadow-lg shadow-brand-500/20"
                            disabled={!(selectedProfile?.email || email) || !password}
                        >
                            Sign In
                        </Button>
                    </form>
                )}

                <div className="mt-8 text-center">
                    <p className="text-xs text-gray-400">© 2026 Smile Enterprise</p>
                </div>
            </Card>
        </div>
    );
};
