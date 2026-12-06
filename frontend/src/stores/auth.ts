import { defineStore } from 'pinia'
import api from '@/api/client'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('buzhiban_token') || '',
    user: (() => {
      try { return JSON.parse(localStorage.getItem('buzhiban_user') || 'null') } catch { return null }
    })(),
  }),
  getters: {
    isLoggedIn: (s) => !!s.token && !!s.user,
    role: (s) => s.user?.role || 'user',
  },
  actions: {
    async login(username: string, password: string) {
      const data = await api.post('/auth/login', { username, password }) as any
      this.token = data.token
      this.user = data.user
      localStorage.setItem('buzhiban_token', data.token)
      localStorage.setItem('buzhiban_user', JSON.stringify(data.user))
      return data
    },
    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem('buzhiban_token')
      localStorage.removeItem('buzhiban_user')
    },
  },
})
