<template>
  <div class="admin-layout">
    <aside class="sidebar">
      <div class="sidebar-header">
        <router-link to="/" class="brand">☾ 今晚不值班</router-link>
        <div class="brand-sub">运营管理后台</div>
      </div>
      <nav class="admin-nav">
        <router-link to="/admin">📊 驾驶舱</router-link>
        <router-link to="/admin/articles">📝 内容管理</router-link>
        <router-link to="/admin/resources">📚 资源管理</router-link>
        <router-link to="/admin/audit">🔍 医学审核</router-link>
        <router-link to="/admin/community">💬 社区帖子</router-link>
        <router-link to="/admin/schedule">📅 发布日历</router-link>
        <router-link to="/admin/feedback">📮 用户反馈</router-link>
        <router-link to="/admin/projects">📋 项目管理</router-link>
      </nav>
      <div class="sidebar-footer">
        <div class="admin-user">{{ authStore.user?.real_name || authStore.user?.username }}</div>
        <div class="admin-role">{{ roleLabel }}</div>
        <button @click="doLogout" class="btn-ghost btn-sm">退出</button>
      </div>
    </aside>
    <div class="admin-main">
      <router-view />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
const authStore = useAuthStore()
const router = useRouter()

const roleLabel = computed(() => {
  const map: Record<string, string> = { admin: '系统管理员', ops: '运营人员', editor: '内容编辑', reviewer: '专业审核', final_reviewer: '学术终审', user: '普通用户' }
  return map[authStore.role] || authStore.role
})

function doLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<style lang="scss" scoped>
.admin-layout { display: flex; min-height: 100vh; }
.sidebar {
  width: 240px; flex-shrink: 0;
  background: var(--midnight-blue);
  color: rgba(255,255,255,0.85);
  display: flex; flex-direction: column;
  padding: 24px 0;
}
.sidebar-header { padding: 0 20px 24px; border-bottom: 1px solid rgba(255,255,255,0.1); margin-bottom: 16px; }
.brand { color: white; font-size: 18px; font-weight: 700; }
.brand-sub { font-size: 12px; opacity: 0.6; margin-top: 4px; }

.admin-nav {
  display: flex; flex-direction: column; gap: 2px; padding: 0 12px;
  a {
    padding: 10px 14px; border-radius: 6px;
    font-size: 14px; color: rgba(255,255,255,0.75);
    &.router-link-active { background: rgba(255,200,87,0.15); color: var(--warm-yellow); font-weight: 500; }
    &:hover { background: rgba(255,255,255,0.08); color: white; text-decoration: none; }
  }
}

.sidebar-footer {
  margin-top: auto; padding: 16px 20px;
  border-top: 1px solid rgba(255,255,255,0.1);
  .admin-user { font-weight: 600; color: white; }
  .admin-role { font-size: 12px; opacity: 0.6; margin-bottom: 8px; }
}

.admin-main { flex: 1; background: var(--warm-paper); padding: 32px 40px; }
.btn-sm { padding: 4px 10px; font-size: 12px; }
</style>
