import axios from 'axios'
import { toast } from 'react-toastify'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle errors & token refresh
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config

    // 401 — try refresh token
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/login')) {
      originalRequest._retry = true
      const userId = localStorage.getItem('userId')
      const refreshToken = localStorage.getItem('refreshToken')

      if (userId && refreshToken) {
        try {
          const res = await axios.post('/api/auth/refresh-token', null, {
            params: { userId, refreshToken },
          })
          const newToken = res.data.data.accessToken
          localStorage.setItem('accessToken', newToken)
          originalRequest.headers.Authorization = `Bearer ${newToken}`
          return api(originalRequest)
        } catch {
          localStorage.clear()
          window.location.href = '/login'
          return Promise.reject(error)
        }
      } else {
        localStorage.clear()
        window.location.href = '/login'
      }
    }

    // Show error toast for non-401
    const message = error.response?.data?.message || 'Đã xảy ra lỗi, vui lòng thử lại'
    if (error.response?.status !== 404) {
      toast.error(message)
    }

    return Promise.reject(error)
  }
)

export default api
