<template>
  <div class="profile-page">
    <div class="container">
      <header class="page-header card">
        <div class="avatar">👤</div>
        <div class="info">
          <h1>{{ authStore.user?.real_name || authStore.user?.username || '未登录' }}</h1>
          <p>{{ authStore.user?.role ? `角色：${authStore.user.role}` : '请先登录' }}</p>
        </div>
        <div class="actions">
          <button v-if="authStore.isLoggedIn" @click="doLogout">退出登录</button>
          <router-link v-else to="/login" class="btn-outline">登录</router-link>
        </div>
      </header>

      <div class="sections">
        <section class="card"><h2>我的工具箱</h2><p>收藏、工作清单与阅读任务均可在本机使用，无需登录。</p><router-link to="/toolbox">管理本地工具箱 →</router-link></section>
        <!-- 我的收藏 -->
        <section class="card">
          <h2>⭐ 我的收藏（{{ favorites.length }}）</h2>
          <div v-if="favoriteResources.length" class="fav-grid">
            <div v-for="r in favoriteResources" :key="r.id" class="fav-item">
              <router-link :to="`/tools/${r.id}`">{{ r.title }}</router-link>
              <button class="del" @click="removeFav(r.id)">✕</button>
            </div>
          </div>
          <EmptyState illustration="duty"
            v-else
            icon="☆"
            title="还没有收藏"
            subtitle="遇到好的资源点一下星星，下次值班就能秒找到"
            action-text="去工具库看看"
            action-href="/tools"
            action-variant="ghost"
            centered
          />
        </section>

        <!-- 浏览记录 -->
        <section class="card">
          <h2>🕒 浏览记录（{{ history.length }}）</h2>
          <div v-if="history.length" class="hist-list">
            <div v-for="(h, i) in history" :key="i" class="hist-item">
              <router-link :to="`/tools/${h.id}`">{{ h.title }}</router-link>
              <span class="muted">{{ h.time }}</span>
            </div>
          </div>
          <EmptyState illustration="duty"
            v-else
            icon="📋"
            title="还没有浏览记录"
            subtitle="看过的资源会出现在这里，方便回顾"
            centered
          />
          <button v-if="history.length" class="btn-ghost" @click="clearHistory">清除记录</button>
        </section>

        <!-- 数据与隐私 -->
        <section class="card">
          <h2>🔒 数据与隐私管理</h2>
          <ul class="privacy-list">
            <li>收藏保存在本地浏览器（localStorage），当前未实现跨设备账号同步。</li>
            <li>浏览记录仅在本地留存，不会上传到服务器。</li>
            <li>本站不收集真实临床数据，账号信息最小化。</li>
          </ul>
          <div class="privacy-actions">
            <button class="btn-outline" @click="exportData">导出我的数据</button>
            <button class="btn-danger" @click="clearAll">清除本页收藏及浏览记录</button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/api/client'
import EmptyState from '@/components/EmptyState.vue'

const authStore = useAuthStore()
const router = useRouter()

interface FavResource { id: string; title: string }
interface HistoryItem { id: string; title: string; time: string }

const favorites = ref<string[]>([])
const favoriteResources = ref<FavResource[]>([])
const history = ref<HistoryItem[]>([])

function loadFavorites() {
  try {
    favorites.value = JSON.parse(localStorage.getItem('user_favorites') || '[]')
  } catch { favorites.value = [] }
}
function loadHistory() {
  try {
    history.value = JSON.parse(localStorage.getItem('user_history') || '[]')
  } catch { history.value = [] }
}
async function loadFavoriteDetails() {
  const list: FavResource[] = []
  for (const id of favorites.value) {
    try {
      const data: any = await api.get(`/public/resources/${id}`)
      list.push({ id, title: data?.title || `资源 #${id}` })
    } catch {
      list.push({ id, title: `资源 #${id}` })
    }
  }
  favoriteResources.value = list
}

function removeFav(id: string) {
  favorites.value = favorites.value.filter(f => f !== id)
  localStorage.setItem('user_favorites', JSON.stringify(favorites.value))
  favoriteResources.value = favoriteResources.value.filter(f => f.id !== id)
}
function clearHistory() {
  localStorage.removeItem('user_history')
  history.value = []
}
function clearAll() {
  if (confirm('确定清除收藏与浏览记录吗？清单与阅读进度请在我的工具箱管理。')) {
    localStorage.removeItem('user_favorites')
    localStorage.removeItem('user_history')
    favorites.value = []
    favoriteResources.value = []
    history.value = []
  }
}
function exportData() {
  const data = {
    favorites: favorites.value,
    history: history.value,
    exported_at: new Date().toISOString(),
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = 'buzhiban-export.json'; a.click()
  URL.revokeObjectURL(url)
}

function doLogout() {
  authStore.logout()
  router.push('/login')
}

onMounted(() => {
  loadFavorites()
  loadHistory()
  loadFavoriteDetails()
})
</script>

<style lang="scss" scoped>
.profile-page { padding: 32px 0 64px; }
.page-header {
  display: flex; align-items: center; gap: 20px; padding: 28px; margin-bottom: 28px;
  .avatar { font-size: 48px; width: 80px; height: 80px; border-radius: 50%; background: var(--fog-blue-gray);
    display: flex; align-items: center; justify-content: center; }
  .info { flex: 1; h1 { margin: 0 0 4px; color: var(--midnight-blue); } p { margin: 0; color: var(--text-secondary); font-size: 14px; } }
}
.btn-outline {
  display: inline-block; padding: 8px 20px; border: 1px solid var(--medical-blue);
  color: var(--medical-blue); border-radius: var(--radius-sm); text-decoration: none; font-size: 14px;
  &:hover { background: var(--medical-blue); color: white; text-decoration: none; }
}

.sections { display: flex; flex-direction: column; gap: 20px; }
.sections .card { padding: 28px; }
.sections h2 { margin: 0 0 16px; color: var(--midnight-blue); font-size: 17px; }

.fav-grid { display: flex; flex-direction: column; gap: 8px; }
.fav-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 14px; background: var(--warm-paper); border-radius: var(--radius-sm);
  a { color: var(--midnight-blue); font-size: 14px; }
  .del { background: transparent; color: var(--text-muted); padding: 4px 8px; font-size: 16px;
    &:hover { color: #d63031; background: transparent; } }
}

.hist-list { display: flex; flex-direction: column; gap: 8px; }
.hist-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 8px 0; border-bottom: 1px solid var(--border);
  a { color: var(--midnight-blue); font-size: 14px; }
  .muted { font-size: 12px; color: var(--text-muted); }
}

.empty-hint { color: var(--text-muted); font-size: 14px; }
.btn-ghost { background: transparent; color: var(--text-muted); margin-top: 12px;
  &:hover { background: var(--fog-blue-gray); color: var(--midnight-blue); } }

.privacy-list { padding-left: 20px; color: var(--text-secondary); font-size: 14px; margin: 0 0 20px; }
.privacy-list li + li { margin-top: 6px; }
.privacy-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.btn-danger { background: #d63031; &:hover { background: #b71c1c; } }
</style>
