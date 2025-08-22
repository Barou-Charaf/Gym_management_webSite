import axios from 'axios';
import Cookies from 'js-cookie';

// Create axios instance with base configuration
const api = axios.create({
    baseURL: 'http://localhost:9090',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const tokenFromCookie = Cookies.get('token');
        const token = tokenFromCookie || localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            Cookies.remove('token');
            Cookies.remove('userRole');
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            // Don't redirect for public endpoints (reviews, coaches, etc.)
            const publicEndpoints = ['/reviews/coach/', '/coaches/public', '/coaches/'];
            const isPublicEndpoint = publicEndpoints.some(endpoint =>
                error.config?.url?.includes(endpoint)
            );

            if (!isPublicEndpoint) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth endpoints
const authApi = {
    login: (data) => api.post('/auth/login', data),
    register: (data) => api.post('/auth/register', data),
    logout: () => api.post('/auth/logout'),
    getCurrentUser: () => api.get('/auth/me'),
    updateUser: (data) => api.put('/auth/me', data),
    changePassword: (data) => api.put('/auth/change-password', data),
};

// Coach/Trainer endpoints
const coachApi = {
    getAllCoaches: () => api.get('/coaches'),
    getCoachById: (id) => api.get(`/coaches/${id}`),
    searchCoaches: (params) => api.get('/coaches/search', { params }),
    getAvailableCoaches: () => api.get('/coaches/public'),
    searchAvailableCoaches: (params) => api.get('/coaches/public/search', { params }),
    getCoachReviews: (coachId) => api.get(`/reviews/coach/${coachId}`),
    createReview: (data) => api.post('/reviews', data),
    updateReview: (reviewId, data) => api.put(`/reviews/${reviewId}`, data),
    deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`),
    getMyReviewForCoach: (coachId) => api.get(`/reviews/coach/${coachId}/my-review`),
};

// Booking endpoints
const bookingApi = {
    requestBooking: (data) => api.post('/bookings/request', data),
    getMyBookings: () => api.get('/bookings/client/all'),
    cancelBooking: (bookingId) => api.put(`/bookings/${bookingId}/cancel`),
};

// Chat endpoints
const chatApi = {
    sendMessage: (data) => api.post('/chat/client/send', data),
    getConversation: (clientId, coachId) => api.get('/chat/conversations', { params: { clientId, coachId } }),
    getUnreadCount: () => api.get('/chat/unread-count/client'),
    markAsRead: (messageId) => api.put(`/chat/messages/${messageId}/read`),
};

export { authApi, coachApi, bookingApi, chatApi };
export default api;
