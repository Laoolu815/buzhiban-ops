<template>
  <div class="tools-page">
    <header class="container page-hero">
      <span class="eyebrow">临床工具库</span>
      <h1>模板 · 速查 · 句库</h1>
      <p>从病历书写到应急处理，38 份资料 19 个科室。核对来源版本，以实际审核为准。</p>
    </header>
    <div class="container tools-layout">
      <!-- 侧边栏科室筛选 -->
      <aside class="sidebar">
        <h3 class="sb-title">科室</h3>
        <ul class="dept-list">
          <li
            v-for="d in departments"
            :key="d.id"
            :class="{ active: currentDept === d.id }"
            @click="currentDept = d.id; search()"
          >{{ d.name }}</li>
        </ul>
      </aside>

      <!-- 主区域 -->
      <div class="main">
        <!-- 快捷入口置顶 -->
        <div v-if="quickstarts.length" class="quick-top card">
          <span class="qt-label">⚡ 快捷入口</span>
          <router-link
            v-for="q in quickstarts"
            :key="q.id"
            :to="`/tools/${q.id}`"
            class="qt-chip"
          >{{ q.title }}</router-link>
        </div>

        <!-- 搜索框 -->
        <div class="search-bar">
          <input v-model="keyword" type="text" placeholder="搜索模板、速查、句库…" @keyup.enter="search()" />
          <button @click="search()">搜索</button>
        </div>

        <!-- Tabs -->
        <div class="tabs">
          <button
            v-for="t in tabs"
            :key="t.value"
            :class="{ active: currentTab === t.value }"
            @click="currentTab = t.value; search()"
          >{{ t.label }}</button>
        </div>

        <ServiceGuides center="tools" heading="工具使用指南" />
        <!-- 加载骨架 -->
        <div v-if="loading" class="resource-grid">
          <div v-for="i in 6" :key="i" class="resource-card card skeleton-card">
            <div class="sk sk-line" style="width:70%"></div>
            <div class="sk sk-line sk-sub"></div>
            <div class="sk sk-line sk-sub"></div>
          </div>
        </div>

        <!-- 资源网格 -->
        <div v-else-if="filteredResources.length" class="resource-grid">
          <div
            v-for="r in filteredResources"
            :key="r.id"
            class="resource-card card"
          >
            <router-link :to="`/tools/${r.id}`" class="rc-link">
              <h3>{{ r.title }}</h3>
              <p class="rc-subtitle">{{ r.subtitle || r.scene || '暂无场景说明' }}</p>
              <div class="rc-meta">
                <span v-if="r.source_organization" class="tag">{{ r.source_organization }}</span>
                <span v-if="r.department_name" class="tag dept">{{ r.department_name }}</span>
              </div>
            </router-link>
            <button
              class="fav-btn"
              :class="{ active: favorites.has(r.id) }"
              @click.stop="toggleFav(r.id)"
            >{{ favorites.has(r.id) ? '★' : '☆' }}</button>
          </div>
        </div>
        <div v-else-if="loadError" class="card" role="alert" style="padding:20px">资源加载失败，请重试。 <button @click="search()">重新加载</button></div>
        <EmptyState illustration="doc"
          v-else
          :icon="keyword ? '🔍' : (currentTab === 'template' ? '📋' : currentTab === 'quick_reference' ? '⚡' : '💬')"
          :title="keyword ? '没搜到匹配的资源' : (currentTab === 'template' ? '暂时没有模板' : currentTab === 'quick_reference' ? '暂时没有速查' : currentTab === 'checklist' ? '暂时没有已审核工作清单' : '暂时没有句库')"
          :subtitle="keyword ? `试试换个关键词，比如 ${['心梗','室颤','子痫','休克'][(keyword.length)%4]}` : '更多资源正在整理中'"
          :hint="keyword ? '或者清空搜索，看看全部资源' : '正式资源以实际公开列表为准'"
          action-text="清空搜索"
          @action="keyword = ''; search()"
          variant="soft"
        />
        <button v-if="!loading && !loadError && resources.length < total" class="card" style="padding:12px;margin-top:16px" @click="search(true)">加载更多资源（{{ resources.length }} / {{ total }}）</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ServiceGuides from '@/components/ServiceGuides.vue'
import { ref, computed, onMounted } from 'vue'
import api from '@/api/client'
import EmptyState from '@/components/EmptyState.vue'

interface Department { id: string; name: string }
interface Resource {
  id: string; title: string; subtitle?: string; scene?: string;
  source_organization?: string; department_name?: string; department_id?: string | null;
  type?: string; keywords?: string[]
}

const tabs = [
  { value: 'template', label: '模板' },
  { value: 'quick_reference', label: '速查' },
  { value: 'phrase_library', label: '句库' },
  { value: 'checklist', label: '工作清单' },
]

const departments = ref<Department[]>([{ id: '', name: '全部科室' }])
const resources = ref<Resource[]>([])
const quickstarts = ref<{ id: string; title: string }[]>([])
const currentDept = ref('')
const currentTab = ref('template')
const keyword = ref('')
const favorites = ref<Set<string>>(new Set())
const loading = ref(true)
const loadError = ref(false)
const total = ref(0)
const currentPage = ref(1)
let requestId = 0

function loadFavorites() {
  try {
    const raw = localStorage.getItem('user_favorites')
    if (raw) favorites.value = new Set(JSON.parse(raw))
  } catch { /* empty */ }
}
function saveFavorites() {
  localStorage.setItem('user_favorites', JSON.stringify([...favorites.value]))
}
function toggleFav(id: string) {
  if (favorites.value.has(id)) favorites.value.delete(id)
  else favorites.value.add(id)
  saveFavorites()
}

const filteredResources = computed(() => {
  return resources.value.filter(r => {
    if (r.type && r.type !== currentTab.value) return false
    if (currentDept.value && r.department_id !== currentDept.value) return false
    if (keyword.value) {
      const kw = keyword.value.toLowerCase()
      if (!(r.title?.toLowerCase().includes(kw) || r.subtitle?.toLowerCase().includes(kw) ||
            r.keywords?.some(k => k.toLowerCase().includes(kw)))) return false
    }
    return true
  })
})

async function loadData() {
  try {
    const data: any = await api.get('/public/departments')
    const list = Array.isArray(data) ? data : (data?.items || data?.departments || [])
    departments.value = [{ id: '', name: '全部科室' }, ...list]
  } catch { /* empty */ }

  try {
    const data: any = await api.get('/public/quickstart')
    quickstarts.value = Array.isArray(data) ? data : (data?.items || data?.quickstarts || [])
  } catch { /* empty */ }

  await search()
}

async function search(more = false) {
  const request = ++requestId
  loading.value = true
  loadError.value = false
  const nextPage = more ? currentPage.value + 1 : 1
  if (!more) { resources.value = []; total.value = 0 }
  try {
    const params: any = { type: currentTab.value, page_size: 30, page: nextPage }
    if (currentDept.value) params.department_id = currentDept.value
    if (keyword.value) params.keyword = keyword.value
    const data: any = await api.get('/public/resources', { params })
    if (request !== requestId) return
    const items: Resource[] = Array.isArray(data) ? data : (data?.items || data?.resources || [])
    resources.value = more ? [...resources.value, ...items] : items
    currentPage.value = nextPage
    total.value = data?.total ?? items.length
  } catch {
    if (request === requestId) { loadError.value = true; resources.value = []; total.value = 0 }
  } finally {
    if (request === requestId) loading.value = false
  }
}

onMounted(() => {
  loadFavorites()
  loadData()
})
</script>

<style lang="scss" scoped>
.tools-page { padding: 32px 0 64px; }
.tools-layout { display: flex; gap: 28px; }

.sidebar {
  width: 200px; flex-shrink: 0;
  .sb-title { font-size: 14px; color: var(--text-muted); font-weight: 500; margin: 0 0 12px; }
  .dept-list { list-style: none; padding: 0; margin: 0; }
  .dept-list li {
    padding: 10px 12px; border-radius: var(--radius-sm); cursor: pointer;
    font-size: 14px; color: var(--text-secondary);
    &:hover { background: var(--fog-blue-gray); }
    &.active { background: var(--medical-blue); color: white; font-weight: 500; }
  }
}

.main { flex: 1; min-width: 0; }

.quick-top {
  padding: 16px 20px; margin-bottom: 20px;
  display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
  .qt-label { font-weight: 500; font-size: 13px; color: var(--midnight-blue); margin-right: 4px; }
  .qt-chip {
    padding: 6px 14px; border-radius: 100px; background: var(--fog-blue-gray);
    color: var(--midnight-blue); font-size: 13px; text-decoration: none;
    &:hover { background: var(--medical-blue); color: white; text-decoration: none; }
  }
}

.search-bar {
  display: flex; gap: 12px; margin-bottom: 24px;
  input { flex: 1; padding: 12px 16px; font-size: 15px; }
}

.tabs {
  display: flex; gap: 4px; margin-bottom: 24px;
  button {
    background: transparent; color: var(--text-secondary);
    &:hover { background: var(--fog-blue-gray); color: var(--midnight-blue); }
    &.active { background: var(--midnight-blue); color: white; }
  }
}

.resource-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px;
}
.resource-card {
  position: relative; padding: 20px; transition: all 0.2s;
  &:hover { box-shadow: var(--shadow-md); }
  .rc-link {
    text-decoration: none; color: inherit; display: block; padding-right: 32px;
    h3 { margin: 0 0 8px; font-size: 15px; color: var(--midnight-blue); line-height: 1.4; }
    .rc-subtitle { margin: 0 0 12px; font-size: 13px; color: var(--text-secondary); }
    .rc-meta { display: flex; gap: 6px; flex-wrap: wrap; }
  }
  .tag.dept { background: var(--warm-paper); color: var(--midnight-blue); }
  .fav-btn {
    position: absolute; top: 16px; right: 16px;
    background: transparent; color: var(--text-muted);
    font-size: 20px; padding: 4px;
    &.active { color: var(--warm-yellow); }
    &:hover { background: transparent; }
  }
}

.empty-hint { text-align: center; padding: 64px; color: var(--text-muted); }

/* 骨架屏 */
.skeleton-card { padding: 20px; }
.sk {
  height: 14px; border-radius: 4px; margin-bottom: 10px;
  background: linear-gradient(90deg, var(--border) 25%, #f0ece6 37%, var(--border) 63%);
  background-size: 400% 100%; animation: sk-anim 1.4s ease infinite;
}
.sk-sub { height: 12px; width: 90%; }
@keyframes sk-anim {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}
</style>
