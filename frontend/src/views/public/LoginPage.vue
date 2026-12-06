<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-brand">
        <div class="logo">☾</div>
        <h1>今晚不值班</h1>
        <p>运营管理后台 · 登录</p>
      </div>
      <form @submit.prevent="onLogin" class="login-form">
        <label>
          <span>用户名</span>
          <input v-model="form.username" type="text" placeholder="buzhiban_admin" required />
        </label>
        <label>
          <span>密码</span>
          <input v-model="form.password" type="password" placeholder="••••••••" required />
        </label>
        <button type="submit" :disabled="loading">{{ loading ? '登录中…' : '登录' }}</button>
        <div v-if="error" class="err">{{ error }}</div>
      </form>
      <div class="login-hint">
        公开网站无需登录，任何人都能访问。登录后进入运营管理后台。
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const form = reactive({ username: '', password: '' })
const loading = ref(false)
const error = ref('')

async function onLogin() {
  loading.value = true; error.value = ''
  try {
    await auth.login(form.username, form.password)
    const redirect = (route.query.redirect as string) || '/admin'
    router.push(redirect)
  } catch (e: any) {
    error.value = e.message || '登录失败'
  } finally { loading.value = false }
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, var(--midnight-blue) 0%, #1a4872 50%, #2a5d8a 100%);
}
.login-card {
  width: 400px; padding: 40px; border-radius: 20px;
  background: rgba(255,255,255,0.97);
  box-shadow: 0 24px 64px rgba(0,0,0,0.25);
}
.login-brand { text-align: center; margin-bottom: 32px; }
.logo {
  width: 64px; height: 64px; border-radius: 16px;
  background: var(--midnight-blue); color: var(--warm-yellow);
  font-size: 32px; display: flex; align-items: center; justify-content: center;
  margin: 0 auto 16px;
}
h1 { margin: 0; font-size: 24px; color: var(--midnight-blue); }
.login-brand p { margin: 4px 0 0; color: var(--text-secondary); font-size: 14px; }

.login-form { display: flex; flex-direction: column; gap: 16px; }
label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--text-secondary); }
button { padding: 12px; font-size: 15px; border-radius: 8px; margin-top: 8px; }
.err { color: #c0392b; font-size: 13px; text-align: center; }
.login-hint { margin-top: 20px; font-size: 12px; color: var(--text-muted); text-align: center; }
</style>
