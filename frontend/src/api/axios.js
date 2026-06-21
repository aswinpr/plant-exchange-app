import axios from 'axios'


// const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'
// const API_BASE_URL = 'https://plant-exchange-app-production.up.railway.app/api/v1'
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:8000/api/v1'

console.log('API URL:', API_BASE_URL)

console.log('TEST API URL:', API_BASE_URL)
console.log('ENV:', import.meta.env.VITE_API_URL)

if (!import.meta.env.VITE_API_URL) {
  console.warn('VITE_API_URL is not set. Falling back to localhost. Set VITE_API_URL in Railway or in frontend/.env.production for live deploys.')
}

console.log('API URL:', API_BASE_URL)

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ── Request interceptor ───────────────────────────
// Automatically adds Bearer token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor ──────────────────────────
// Handles token expiry automatically
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config

    // if 401 and not already retrying
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const refresh = localStorage.getItem('refresh_token')
        const response = await axios.post(
          `${API_BASE_URL}/auth/refresh/`,
          { refresh }
        )
        const newAccess = response.data.access
        localStorage.setItem('access_token', newAccess)
        original.headers.Authorization = `Bearer ${newAccess}`
        return api(original)
      } catch {
        // refresh failed — logout
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api