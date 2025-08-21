import api from './api';

// Booking API Service
export const bookingApi = {
    requestBooking: (data) => api.post('/bookings/request', data),
    getMyBookings: () => api.get('/bookings/client/all'),
    cancelBooking: (bookingId) => api.put(`/bookings/${bookingId}/cancel`),
};

export default bookingApi;
