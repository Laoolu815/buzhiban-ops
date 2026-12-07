<template>
  <div class="layout">
    <header class="topbar">
      <div class="container topbar-inner">
        <router-link to="/" class="brand">
          <span class="brand-mark">☾</span>
          <span class="brand-text">今晚不值班</span>
        </router-link>
        <nav class="nav">
          <router-link to="/tools">找工具</router-link>
          <router-link to="/learn">白衣学习</router-link>
          <router-link to="/grow">成长中心</router-link>
          <router-link to="/community">同行社区</router-link>
          <router-link to="/toolbox">我的工具箱</router-link>
          <router-link to="/help">找帮助</router-link>
        </nav>
        <div class="topbar-right">
          <router-link v-if="authStore.isLoggedIn" to="/me" class="me">👤 {{ authStore.user?.real_name || authStore.user?.username }}</router-link>
          <router-link v-else to="/login" class="btn-outline">登录</router-link>
        </div>
      </div>
    </header>
    <main>
      <router-view />
    </main>
    <footer class="site-footer">
      <div class="container">
        <p class="tagline">让临床工作多一份从容，让白袍生活少一份孤独。</p>
        <p class="disclaimer">模板和速查仅供教学参考框架，诊疗以最新指南、所在医院规范及上级医师意见为准。</p>
        <p class="credit">© 今晚不值班 · 白袍研习社 · V2.3</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
const authStore = useAuthStore()
</script>

<style lang="scss" scoped>
.layout { display: flex; flex-direction: column; min-height: 100vh; }
main { flex: 1; }

.topbar {
  position: sticky; top: 0; z-index: 100;
  background: rgba(245, 242, 234, 0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.topbar-inner {
  display: flex; align-items: center; gap: 32px;
  height: 64px;
}
.brand {
  display: flex; align-items: center; gap: 8px;
  font-weight: 700; font-size: 18px;
  color: var(--midnight-blue);
  .brand-mark {
    width: 32px; height: 32px;
    background: var(--midnight-blue);
    color: var(--warm-yellow);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px;
  }
  &:hover { text-decoration: none; }
}
.nav {
  display: flex; gap: 4px;
  a {
    padding: 8px 14px; border-radius: 6px;
    color: var(--text-secondary); font-size: 14px;
    &.router-link-active { color: var(--midnight-blue); background: var(--fog-blue-gray); font-weight: 500; }
    &:hover { color: var(--midnight-blue); background: var(--fog-blue-gray); text-decoration: none; }
  }
}
.topbar-right { margin-left: auto; }

.site-footer {
  background: var(--midnight-blue); color: rgba(255,255,255,0.7);
  padding: 48px 0 32px;
  margin-top: 64px;
  .container { max-width: var(--max-w); padding: 0 24px; }
  .tagline { font-size: 20px; font-weight: 600; color: white; margin-bottom: 16px; }
  .disclaimer { font-size: 13px; opacity: 0.7; margin-bottom: 24px; }
  .credit { font-size: 12px; opacity: 0.5; }
}
</style>
