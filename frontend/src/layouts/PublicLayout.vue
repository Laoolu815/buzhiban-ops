<template>
  <div class="v3-shell">
    <a class="skip" href="#main">跳到主要内容</a>
    <div class="app-shell">
      <!-- 侧栏 -->
      <aside class="sidebar">
        <router-link to="/" class="brand">
          <div class="brandmark"><V3Icon name="moon" /></div>
          <div>
            <div class="brand-name">今晚不值班</div>
            <div class="brand-sub">青年医生的成长伙伴</div>
          </div>
        </router-link>

        <nav class="nav" aria-label="主导航">
          <div class="nav-label">工作台</div>
          <router-link to="/" class="nav-link" :class="{ active: isActive('/') }">
            <V3Icon name="home" />首页
          </router-link>
          <router-link to="/workspace" class="nav-link" :class="{ active: isActive('/workspace') }">
            <V3Icon name="workspace" />我的工作台
          </router-link>
          <div class="nav-label">服务模块</div>
          <router-link
            v-for="m in MODULES"
            :key="m.id"
            :to="`/${m.id}`"
            class="nav-link"
            :class="{ active: isActive(`/${m.id}`) }"
          >
            <V3Icon :name="m.icon" />{{ m.title }}
          </router-link>
        </nav>

        <div class="sidebar-bottom">
          <strong>今晚不值班 · 白袍研习社</strong>
          收藏、清单与笔记仅保存在当前浏览器。不接入临床系统。
          <div style="margin-top: 8px">
            <router-link v-if="authStore.isLoggedIn" to="/me">个人中心</router-link>
            <router-link v-else to="/login">登录账号</router-link>
          </div>
        </div>
      </aside>

      <!-- 主区域 -->
      <div class="workspace">
        <header class="topbar">
          <div class="breadcrumb">今晚不值班　/　<strong>{{ crumb }}</strong></div>
          <form class="searchbar" role="search" @submit.prevent="onSearch">
            <V3Icon name="search" />
            <input
              ref="searchInput"
              v-model="q"
              name="q"
              aria-label="搜索全站资源"
              placeholder="搜索模板、文献、规培、成长…"
              autocomplete="off"
            />
            <span class="keyhint" aria-hidden="true">/</span>
            <button type="submit" aria-label="搜索"><V3Icon name="arrow" /></button>
          </form>
          <router-link to="/workspace" class="top-profile" aria-label="打开我的工作台">
            <span class="avatar"><V3Icon name="user" /></span>
            {{ authStore.isLoggedIn ? (authStore.user?.real_name || authStore.user?.username || '我的工作台') : '我的工作台' }}
          </router-link>
        </header>

        <main id="main" tabindex="-1" class="main">
          <router-view v-slot="{ Component }">
            <transition name="v3-page" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
          <footer class="foot">
            <span>© 今晚不值班 · 青年医生的成长伙伴</span>
            <span>
              学习与工作组织用途 ·
              <router-link to="/about">关于平台与使用边界</router-link> ·
              <router-link to="/help">帮助中心</router-link>
            </span>
          </footer>
        </main>
      </div>
    </div>

    <V3ResourceDialog />
    <div class="v3-toast" :class="{ 'toast-visible': !!toastMsg }" role="status" aria-live="polite">{{ toastMsg }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import V3Icon from '@/components/V3Icon.vue'
import V3ResourceDialog from '@/components/V3ResourceDialog.vue'
import { MODULES } from '@/content/v3Data'
import { toastMsg } from '@/utils/v3Store'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const q = ref('')
const searchInput = ref<HTMLInputElement | null>(null)

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  if (path === '/workspace') return route.path.startsWith('/workspace') || route.path.startsWith('/me')
  if (path === '/tools') return route.path.startsWith('/tools') || route.path.startsWith('/toolbox')
  if (path === '/learn') return route.path.startsWith('/learn')
  return route.path === path || route.path.startsWith(`${path}/`)
}

const crumb = computed(() => {
  const p = route.path
  if (p === '/') return '首页'
  if (p.startsWith('/workspace')) return '我的工作台'
  if (p.startsWith('/search')) return '搜索结果'
  if (p.startsWith('/about')) return '关于平台'
  if (p.startsWith('/help')) return '帮助中心'
  if (p.startsWith('/me')) return '个人中心'
  if (p.startsWith('/tools/')) return '资源详情'
  if (p.startsWith('/learn/article/')) return '文章详情'
  const found = MODULES.find(m => p === `/${m.id}` || p.startsWith(`/${m.id}/`))
  if (found) return found.title
  if (p.startsWith('/login')) return '登录'
  return '首页'
})

const onSearch = () => {
  const v = q.value.trim()
  router.push(v ? { path: '/search', query: { q: v } } : { path: '/search' })
}

watch(() => route.query.q, (v) => {
  if (route.path === '/search') q.value = typeof v === 'string' ? v : ''
}, { immediate: true })

watch(() => route.path, () => {
  if (route.path !== '/search') q.value = ''
})

const onKeydown = (e: KeyboardEvent) => {
  const tag = (document.activeElement?.tagName || '').toUpperCase()
  if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
    const openDialog = document.querySelector('dialog[open]')
    if (openDialog) return
    e.preventDefault()
    searchInput.value?.focus()
  }
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>
