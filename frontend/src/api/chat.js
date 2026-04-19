import api from './axios'

export const chatAPI = {
  getConversations: () => api.get('/chat/conversations/'),
  startConversation: (userId) => api.post('/chat/conversations/', { user_id: userId }),
  getMessages: (conversationId) => api.get(`/chat/conversations/${conversationId}/messages/`),
}