import api from './api';

export interface LoginData {
    email: string;
    password: string;
}

export interface User {
    id: string;
    email: string;
    role: string;
    fullName: string;
    phone?: string;
}

export interface LoginProfile {
    id: string;
    email: string;
    role: string;
    fullName: string;
}

export const authService = {
    async login(credentials: LoginData) {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },

    async register(userData: any) {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },

    async getProfile() {
        const response = await api.get('/auth/profile');
        return response.data;
    },

    async getLoginProfiles() {
        const response = await api.get('/auth/login-profiles', { suppressToast: true });
        return response.data;
    },

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    getCurrentUser(): User | null {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    },

    getToken(): string | null {
        return localStorage.getItem('token');
    },

    isAuthenticated(): boolean {
        return !!this.getToken();
    },

    isAdmin(): boolean {
        const user = this.getCurrentUser();
        return user?.role === 'ADMIN';
    },
};
