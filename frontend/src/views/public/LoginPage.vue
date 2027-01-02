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
      <router-link to="/" class="back-home">← 返回公开网站首页</router-link>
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
  min-height: 100vh; padding: 24px 16px;
  display: flex; align-items: center; justify-content: center;
  background: radial-gradient(110% 90% at 18% 0%, #1e4158 0%, #142d41 52%, #0d2030 100%);
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.login-card {
  width: min(400px, 100%); padding: 36px 36px 30px; border-radius: 18px;
  background: #fff; border: 1px solid #e0e5e3;
  box-shadow: 0 24px 70px #08121e59;
}
.login-brand { text-align: center; margin-bottom: 28px; }
.logo {
  width: 58px; height: 58px; border-radius: 16px;
  background: #dfc391; color: #193447; border: 1px solid #d4b47d;
  font-size: 30px; line-height: 1; display: flex; align-items: center; justify-content: center;
  margin: 0 auto 14px;
}
h1 { margin: 0; font-size: 23px; font-weight: 800; letter-spacing: 0.4px; color: #142d41; }
.login-brand p {
  margin: 5px 0 0; color: #61717a; font-size: 13px;
  letter-spacing: 0.4px;
}

.login-form { display: flex; flex-direction: column; gap: 15px; }
label { display: flex; flex-direction: column; gap: 6px; font-size: 12px; font-weight: 600; color: #465a61; }
input {
  width: 100%; padding: 11px 12px; border: 1px solid #dbe2de; border-radius: 8px;
  background: #fff; color: #182b38; font-family: inherit; font-size: 14px; outline: none;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
  &:focus { border-color: #9bb3ad; box-shadow: 0 0 0 3px rgba(56, 108, 105, 0.14); }
  &::placeholder { color: #98a6a4; }
}
button {
  min-height: 44px; padding: 11px 14px; margin-top: 6px; border: 0; border-radius: 8px;
  background: #142d41; color: #fff; font-family: inherit; font-size: 14px; font-weight: 650;
  cursor: pointer; transition: background-color 0.15s ease, box-shadow 0.15s ease;
  &:hover { background: #25465b; box-shadow: 0 6px 18px #142d4126; }
  &:active { transform: translateY(1px); box-shadow: none; }
  &:focus-visible { outline: 3px solid #386c69; outline-offset: 2px; }
  &:disabled { opacity: 0.55; cursor: not-allowed; }
}
.err {
  color: #a3423c; background: #f9e9e7; border: 1px solid #f0d5d1;
  border-radius: 8px; padding: 8px 10px; font-size: 12px; text-align: center; line-height: 1.6;
}
.login-hint {
  margin-top: 18px; padding-top: 14px; border-top: 1px solid #eef1ee;
  font-size: 12px; color: #61717a; text-align: center; line-height: 1.7;
}
.back-home {
  display: block; margin-top: 10px; text-align: center; font-size: 12px;
  font-weight: 600; color: #386c69; text-decoration: none;
  &:hover { text-decoration: underline; }
  &:focus-visible { outline: 3px solid #386c69; outline-offset: 2px; border-radius: 4px; }
}
</style>
