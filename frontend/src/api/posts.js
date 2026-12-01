import api from './axios'

export const postsAPI = {
  list: (params) => api.get('/posts/', { params }),
  create: (data) => api.post('/posts/', data),
  detail: (id) => api.get(`/posts/${id}/`),
  recordView: (id) => api.post(`/posts/${id}/view/`),
  update: (id, data) => api.patch(`/posts/${id}/`, data),
  delete: (id) => api.delete(`/posts/${id}/`),
  myPosts: () => api.get('/posts/user/my-posts/'),
}