import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data: { email: string; password: string; name: string; phone?: string; role?: string }) =>
        api.post('/auth/register', data),
    login: (data: { email: string; password: string }) =>
        api.post('/auth/login', data),
    googleAuth: (credential: string) =>
        api.post('/auth/google', { credential }),
    getMe: () => api.get('/auth/me'),
    updateProfile: (data: { name?: string; phone?: string; address?: string; avatar?: string }) =>
        api.put('/auth/profile', data)
};

// User API
export const userAPI = {
    getDashboard: () => api.get('/users/dashboard'),
    getOrders: (params?: { status?: string; page?: number; limit?: number }) =>
        api.get('/users/orders', { params }),
    createOrder: (data: { categoryId: string; title: string; description: string; address: string; paymentMethod?: string }) =>
        api.post('/users/orders', data),
    getOrderById: (id: string) => api.get(`/users/orders/${id}`),
    cancelOrder: (id: string) => api.put(`/users/orders/${id}/cancel`),
    createReview: (orderId: string, data: { rating: number; comment?: string }) =>
        api.post(`/users/orders/${orderId}/review`, data),
    simulatePayment: (orderId: string) => api.post(`/users/orders/${orderId}/pay`),
    getCategories: () => api.get('/users/categories')
};

// Admin API
export const adminAPI = {
    getDashboard: () => api.get('/admin/dashboard'),
    // Users
    getUsers: (params?: { role?: string; search?: string; page?: number; limit?: number }) =>
        api.get('/admin/users', { params }),
    createUser: (data: { email: string; password: string; name: string; phone?: string; role?: string }) =>
        api.post('/admin/users', data),
    updateUser: (id: string, data: { name?: string; phone?: string; role?: string; address?: string }) =>
        api.put(`/admin/users/${id}`, data),
    deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
    // Categories
    getCategories: () => api.get('/admin/categories'),
    createCategory: (data: { name: string; description?: string; icon?: string }) =>
        api.post('/admin/categories', data),
    updateCategory: (id: string, data: { name?: string; description?: string; icon?: string; isActive?: boolean }) =>
        api.put(`/admin/categories/${id}`, data),
    deleteCategory: (id: string) => api.delete(`/admin/categories/${id}`),
    // Orders
    getOrders: (params?: { status?: string; page?: number; limit?: number }) =>
        api.get('/admin/orders', { params }),
    updateOrder: (id: string, data: { status?: string; technicianId?: string; price?: number; notes?: string; scheduledDate?: string }) =>
        api.put(`/admin/orders/${id}`, data),
    deleteOrder: (id: string) => api.delete(`/admin/orders/${id}`),
    // Technicians
    getTechnicians: () => api.get('/admin/technicians'),
    // View as User
    viewAsUser: (userId: string) => api.get(`/admin/view-as-user/${userId}`)
};

// Technician API
export const technicianAPI = {
    getDashboard: () => api.get('/technician/dashboard'),
    getOrders: (params?: { status?: string; page?: number; limit?: number }) =>
        api.get('/technician/orders', { params }),
    getOrderById: (id: string) => api.get(`/technician/orders/${id}`),
    updateOrderStatus: (id: string, data: { status: string; notes?: string; price?: number }) =>
        api.put(`/technician/orders/${id}/status`, data),
    updateProfile: (data: { name?: string; phone?: string; address?: string; avatar?: string }) =>
        api.put('/technician/profile', data)
};

export default api;
