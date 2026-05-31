import axios, { type AxiosRequestConfig } from 'axios';
import toast from 'react-hot-toast';

declare module 'axios' {
    // Allows us to silence toasts for non-critical calls (e.g., settings fetch for cashiers)
    export interface AxiosRequestConfig {
        suppressToast?: boolean;
    }
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

type PendingRequest = { method: string; url: string; data?: any; headers?: any };
const QUEUE_KEY = 'pending-requests';

const enqueueRequest = (req: PendingRequest) => {
    const existing = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    existing.push(req);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(existing));
};

const flushQueue = async () => {
    const pending: PendingRequest[] = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    if (!pending.length) return;
    const remaining: PendingRequest[] = [];
    for (const req of pending) {
        try {
            await api.request({ method: req.method, url: req.url, data: req.data, headers: req.headers, suppressToast: true });
        } catch (e) {
            remaining.push(req);
        }
    }
    localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
};

window.addEventListener('online', () => {
    flushQueue().catch(() => { });
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const isLoginRequest = error.config?.url === '/auth/login';
        const suppressToast = (error.config as AxiosRequestConfig | undefined)?.suppressToast;

        // offline queue for POST/PUT/DELETE when no status
        if (!status && ['post', 'put', 'delete'].includes((error.config?.method || '').toLowerCase())) {
            enqueueRequest({
                method: error.config.method || 'post',
                url: error.config.url || '',
                data: error.config.data ? JSON.parse(error.config.data) : undefined,
                headers: error.config.headers,
            });
            if (!suppressToast) toast.error('You are offline. Request queued and will retry when online.');
            return Promise.reject(error);
        }

        if (status === 401 && !isLoginRequest) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('auth-storage');
            if (!suppressToast) {
                toast.error('Session expired. Please sign in again.');
            }

            const isElectron = /electron/i.test(navigator.userAgent);
            if (isElectron) {
                window.location.hash = '#/login';
            } else {
                window.location.href = '/login';
            }
        } else if (!status) {
            if (!suppressToast) {
                toast.error('You are offline. Data will resume when back online.');
            }
        } else if (status >= 400 && status < 500 && error.response?.data?.message && !suppressToast) {
            toast.error(error.response.data.message);
        }

        return Promise.reject(error);
    }
);

export default api;
