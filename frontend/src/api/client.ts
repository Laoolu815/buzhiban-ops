import axios from 'axios'
import { useAuthStore } from '@/stores/auth'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('buzhiban_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err.response?.data?.error || err.message
    if (err.response?.status === 401) {
      localStorage.removeItem('buzhiban_token')
      const store = useAuthStore()
      store.logout()
    }
    return Promise.reject(new Error(msg))
  },
)

export default api
