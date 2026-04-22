import api from './axios'

export const uploadAPI = {
  uploadImage: (file, folder = 'general') => {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('folder', folder)
    return api.post('/upload/image/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  uploadImages: (files) => {
    const formData = new FormData()
    files.forEach(file => formData.append('images', file))
    return api.post('/upload/images/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}