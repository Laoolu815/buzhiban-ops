import axios from 'axios'
import { useAuthStore } from '@/stores/auth'

// 生产部署时通过 Vite 环境变量注入 Render 后端地址
// 本地开发：Vite proxy /api → localhost:4000
// 生产 Vercel：VITE_API_BASE=https://xxx.onrender.com/api
const api = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE as string) || '/api',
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
