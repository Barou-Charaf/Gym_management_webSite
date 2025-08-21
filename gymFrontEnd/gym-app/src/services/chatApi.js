import api from './api';

// Chat API Service
export const chatApi = {
    sendMessage: (data) => api.post('/chat/client/send', data),
    getConversation: (clientId, coachId) => api.get('/chat/conversations', { params: { clientId, coachId } }),
    getUnreadCount: () => api.get('/chat/unread-count/client'),
    markAsRead: (messageId) => api.put(`/chat/messages/${messageId}/read`),
};

export default chatApi;
