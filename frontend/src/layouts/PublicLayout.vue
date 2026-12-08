<template>
  <div class="layout">
    <header class="siteheader">
      <div class="siteheader-inner container">
        <router-link to="/" class="brand" @click="menuOpen = false">
          <img src="/logo.svg" alt="今晚不值班" class="brand-mark" width="36" height="36" />
          <span class="brand-text">今晚不值班</span>
        </router-link>

        <!-- Desktop nav -->
        <nav class="site-nav">
          <router-link to="/home">首页</router-link>
          <router-link to="/tools">工具库</router-link>
          <router-link to="/learn">学习中心</router-link>
          <router-link to="/grow">成长中心</router-link>
          <router-link to="/community">同行社区</router-link>
        </nav>

        <div class="siteheader-right desktop-only">
          <div class="header-search">
            <span class="hs-icon">🔍</span>
            <input v-model="headerQ" @keyup.enter="onHeaderSearch" placeholder="搜索工具、文章、科室…" class="hs-input" />
          </div>
          <router-link v-if="authStore.isLoggedIn" to="/me" class="nav-user">👤 {{ authStore.user?.real_name || authStore.user?.username }}</router-link>
          <router-link v-else to="/login" class="btn-outline-sm">登录</router-link>
        </div>

        <!-- Mobile hamburger -->
        <button class="hamburger mobile-only" @click="menuOpen = !menuOpen" :aria-expanded="menuOpen">
          <span></span><span></span><span></span>
        </button>
      </div>

      <!-- Mobile menu -->
      <Transition name="slide-down">
        <div v-if="menuOpen" class="mobile-menu container">
          <router-link v-for="n in navItems" :key="n.to" :to="n.to" @click="menuOpen = false">{{ n.label }}</router-link>
          <div class="mobile-auth">
            <router-link v-if="authStore.isLoggedIn" to="/me" class="nav-user" @click="menuOpen = false">👤 {{ authStore.user?.real_name || authStore.user?.username }}</router-link>
            <router-link v-else to="/login" class="btn-outline-sm" @click="menuOpen = false">登录</router-link>
          </div>
        </div>
      </Transition>
    </header>
    <main>
      <router-view />
    </main>
    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="footer-brand">
          <img src="/logo.svg" alt="logo" class="brand-mark" width="28" height="28" />
          <span>今晚不值班 · 白袍研习社</span>
        </div>
        <nav class="footer-nav">
          <router-link to="/tools">找工具</router-link>
          <router-link to="/learn">白衣学习</router-link>
          <router-link to="/grow">成长中心</router-link>
          <router-link to="/community">同行社区</router-link>
          <router-link to="/about">关于</router-link>
        </nav>
        <p class="disclaimer">模板仅供教学参考框架，诊疗以最新指南与所在医院规范为准。</p>
        <p class="credit">© 今晚不值班 · V2.3 · 让临床工作多一份从容</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
const authStore = useAuthStore()
const router = useRouter()
const menuOpen = ref(false)
const headerQ = ref('')
const onHeaderSearch = () => {
  const q = headerQ.value.trim()
  if (!q) return
  router.push(`/tools?keyword=${encodeURIComponent(q)}`)
}

const navItems = [
  { to: '/tools', label: '找工具' },
  { to: '/learn', label: '白衣学习' },
  { to: '/grow', label: '成长中心' },
  { to: '/community', label: '同行社区' },
  { to: '/help', label: '找帮助' },
]
</script>

<style lang="scss" scoped>
.layout { display: flex; flex-direction: column; min-height: 100vh; }
main { flex: 1; }

/* siteheader — 设计稿对齐 + transition 动效 */
.siteheader {
  background: white;
  border-bottom: 1px solid var(--line);
  position: sticky; top: 0; z-index: 100;
  transition: box-shadow 0.25s ease;
  &:hover { box-shadow: 0 2px 12px rgba(23,54,83,0.06); }
}
.siteheader-inner {
  display: flex; align-items: center; gap: 4px;
  padding: 12px 0;
  min-height: 76px;
}
.brand {
  display: flex; align-items: center; gap: 10px;
  font-weight: 700; font-size: 17px;
  color: var(--navy);
  margin-right: 24px;
  text-decoration: none;
  transition: transform 0.2s ease;
  .brand-mark {
    width: 36px; height: 36px;
    border-radius: 10px;
    display: block;
    transition: transform 0.3s cubic-bezier(.34,1.56,.64,1);
  }
  &:hover { text-decoration: none; transform: translateY(-1px); .brand-mark { transform: rotate(-4deg) scale(1.06); } }
}

.site-nav {
  display: flex; gap: 4px; flex: 1;
  a {
    font-weight: 600;
    color: #526675;
    white-space: nowrap;
    padding: 11px 13px;
    border-radius: 8px;
    font-size: 14px;
    text-decoration: none;
    transition: background-color 0.18s ease, color 0.18s ease, transform 0.18s ease;
    &.router-link-active { background: #e8f0f5; color: var(--navy); }
    &:hover { background: #eef3f6; color: var(--navy); text-decoration: none; transform: translateY(-1px); }
    &:active { transform: translateY(0); }
  }
}

.siteheader-right {
  margin-left: auto;
  display: flex; align-items: center; gap: 10px;
}
.header-search {
  display: flex; align-items: center;
  background: #f3f6f9;
  border-radius: 8px;
  padding: 0 12px;
  height: 38px;
  gap: 6px;
  transition: all 0.2s ease;
  border: 1px solid transparent;
  width: 220px;
  &:focus-within {
    background: white;
    border-color: var(--gold);
    box-shadow: 0 0 0 3px rgba(255,200,87,0.2);
    width: 260px;
  }
  .hs-icon { font-size: 14px; opacity: 0.6; }
  .hs-input {
    flex: 1; border: none; outline: none; background: transparent;
    font-size: 13px; color: var(--navy);
    &::placeholder { color: #94a3b1; }
  }
}
.nav-user {
  font-size: 14px; color: var(--navy); font-weight: 500;
  padding: 8px 14px; border-radius: 8px;
  background: #edf3f6;
  text-decoration: none;
  transition: background-color 0.18s ease;
  &:hover { text-decoration: none; background: #dce7ee; }
}
.btn-outline-sm {
  display: inline-flex; align-items: center;
  padding: 10px 20px; border-radius: 8px;
  background: white; color: var(--navy);
  border: 1px solid var(--line);
  font-weight: 700; font-size: 14px; text-decoration: none;
  transition: all 0.18s ease;
  &:hover { background: var(--navy); color: white; text-decoration: none; border-color: var(--navy); }
}

/* Hamburger */
.hamburger {
  display: none;
  width: 40px; height: 40px;
  background: none; border: none;
  cursor: pointer; flex-direction: column;
  justify-content: center; gap: 5px;
  padding: 0; border-radius: 8px;
  &:hover { background: #eef3f6; }
  span {
    display: block; width: 22px; height: 2px;
    background: var(--navy); border-radius: 2px;
    transition: all 0.25s ease;
    margin: 0 auto;
  }
}

/* Mobile menu */
.mobile-menu {
  display: none;
  flex-direction: column;
  gap: 4px;
  padding: 12px 0 20px;
  border-top: 1px solid var(--line);
  a {
    padding: 14px 16px; border-radius: 8px;
    font-size: 15px; font-weight: 600;
    color: var(--navy); text-decoration: none;
    transition: background-color 0.18s;
    &:hover { background: #eef3f6; text-decoration: none; }
    &.router-link-active { background: #e8f0f5; }
  }
  .mobile-auth { margin-top: 8px; padding-top: 12px; border-top: 1px solid var(--line); display: flex; gap: 8px; }
}

/* Slide-down transition */
.slide-down-enter-active, .slide-down-leave-active { transition: all 0.25s ease; }
.slide-down-enter-from, .slide-down-leave-to { opacity: 0; transform: translateY(-8px); }

/* Footer */
.site-footer {
  background: white;
  border-top: 1px solid var(--line);
  padding: 40px 0 28px;
  margin-top: 64px;
}
.footer-inner {
  max-width: var(--max-w);
  padding: 0 4%;
  text-align: center;
}
.footer-brand {
  display: inline-flex; align-items: center; gap: 8px;
  font-weight: 700; font-size: 16px; color: var(--navy);
  margin-bottom: 16px;
  .brand-mark {
    width: 28px; height: 28px;
    background: var(--navy); color: var(--gold);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px;
  }
}
.footer-nav {
  display: flex; justify-content: center; gap: 24px; flex-wrap: wrap;
  margin-bottom: 20px;
  a { font-size: 14px; color: var(--muted); text-decoration: none; transition: color 0.18s;
    &:hover { color: var(--navy); } }
}
.disclaimer {
  font-size: 12px; color: var(--muted);
  margin: 0 0 12px; line-height: 1.6;
}
.credit {
  font-size: 12px; color: var(--muted);
  margin: 0;
  border-top: 1px solid var(--line);
  padding-top: 16px;
}

/* Card & button transitions — global via :deep */
:deep(.card), :deep([class*="card"]) {
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}
:deep(button), :deep(.btn), :deep([class*="btn-"]) {
  transition: all 0.18s ease;
}

/* Mobile breakpoint */
@media (max-width: 768px) {
  .desktop-only { display: none !important; }
  .mobile-only { display: flex !important; }
  .site-nav { display: none; }
  .mobile-menu { display: flex; }
  .brand-text { font-size: 16px; }
  .footer-nav { gap: 16px; }
}
@media (min-width: 769px) {
  .mobile-only { display: none !important; }
}
</style>
