// Provides the configured API client and handles the stored JWT.
import axios from 'axios'

export const TOKEN_KEY = 'udhs_token'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = /\/auth\/(login|register)$/.test(error.config?.url || '')
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem(TOKEN_KEY)
      window.dispatchEvent(new Event('udhs:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export default apiClient
