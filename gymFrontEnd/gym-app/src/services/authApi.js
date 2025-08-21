import api from './api';

// Authentication API Service
export const authApi = {
    // Login
    login: (credentials) => api.post('/auth/login', credentials),

    // Logout
    logout: (token) => api.post('/auth/logout', { token }),

    // Reset password
    resetPassword: (email) => api.post('/auth/reset-password', { email }),

    // Ping endpoint for testing connection
    ping: () => api.get('/auth/ping'),
};

export default authApi;
