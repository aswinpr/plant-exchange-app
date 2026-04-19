import api from './axios'

export const locationAPI = {
  get: () => api.get('/location/'),
  update: (data) => api.post('/location/', data),
  nearby: (params) => api.get('/location/nearby/', { params }),
}