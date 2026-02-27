import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_URL || 'http://localhost:5000/api',
    withCredentials: true, // Important for cookies
    timeout: 600000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token if available
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    config.withCredentials = true;
    return config;
});

// Response interceptor to handle common errors
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        const url = error.config?.url || '';
        const isAuthRoute = url.includes('/auth/check') || url.includes('/auth/login');

        // Handle blocked user (403 with blocked flag)
        if (error.response?.status === 403 && error.response?.data?.blocked) {
            // Don't redirect if already on an auth route (login/check) to avoid reload loops
            if (!isAuthRoute && typeof window !== 'undefined') {
                localStorage.removeItem('token');
                window.location.href = '/login';
            }
            return Promise.reject(error);
        }

        // Don't redirect on auth check or login failures to prevent infinite loops
        if (error.response?.status === 401) {
            if (!isAuthRoute && typeof window !== 'undefined') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth API functions
export const authAPI = {
    login: async (credentials: { username: string; password: string }) => {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },

    logout: async () => {
        const response = await api.post('/auth/logout');
        return response.data;
    },

    refreshToken: async () => {
        const response = await api.post('/auth/refresh-token');
        return response.data;
    },

    checkAuth: async () => {
        const response = await api.get('/auth/check');
        return response.data;
    },

    checkHealth: async () => {
        const response = await api.get('/health');
        return response.data;
    },
};

export const usersAPI = {
    getUsers: async () => {
        const response = await api.get('/users');
        return response.data;
    },
    toggleUserStatus: async (id: number, is_active: number) => {
        const response = await api.patch(`/users/${id}/status`, { is_active });
        return response.data;
    },
};

export const dataEntryAPI = {
    checkEpic: async (epic: string) => {
        const response = await api.get(`/dataentry/check/${epic}`);
        return response.data;
    },
    saveEntry: async (data: any) => {
        const response = await api.post('/dataentry', data);
        return response.data;
    },
};

export const tasksAPI = {
    getTasks: async (params?: { page?: number; limit?: number; status?: string; priority?: string; search?: string }) => {
        const response = await api.get('/tasks', { params });
        return response.data;
    },
    createTask: async (data: any) => {
        const response = await api.post('/tasks', data);
        return response.data;
    },
    updateTask: async (id: number, data: any) => {
        const response = await api.put(`/tasks/${id}`, data);
        return response.data;
    },
    deleteTask: async (id: number) => {
        const response = await api.delete(`/tasks/${id}`);
        return response.data;
    },
};

export const dashboardAPI = {
    getStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },
};

export const reportsAPI = {
    getSummary: async () => {
        const response = await api.get('/reports/summary');
        return response.data;
    },
    getDetails: async () => {
        const response = await api.get('/reports/details');
        return response.data;
    },
    getAIAnalysis: async () => {
        const response = await api.get('/reports/ai-analysis');
        return response.data;
    },
};

export default api;

