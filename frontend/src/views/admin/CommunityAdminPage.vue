<template>
  <div class="community-admin">
    <header class="page-header">
      <h1>社区帖子管理</h1>
      <p>审核发布 / 拒绝同行社区话题</p>
    </header>

    <!-- 筛选 -->
    <div class="filter-bar card">
      <button
        v-for="s in ['全部', 'pending_review', 'published', 'rejected']"
        :key="s"
        :class="{ active: currentFilter === s }"
        @click="currentFilter = s"
      >{{ s === '全部' ? '全部状态' : statusLabel(s) }}</button>
      <span class="total">共 {{ total }} 条</span>
    </div>

    <!-- 列表 -->
    <div v-if="loading" class="loading-sk">
      <div v-for="i in 3" :key="i" class="sk-row"></div>
    </div>
    <EmptyState illustration="community"
      v-else-if="posts.length === 0"
      icon="💬"
      title="暂无帖子"
      subtitle="通过 public/community 查看"
      centered
    />

    <div v-else class="post-list">
      <div v-for="p in posts" :key="p.id" class="post-item card">
        <div class="p-top">
          <span class="p-status" :class="'status-' + p.status">{{ statusLabel(p.status) }}</span>
          <span v-if="p.category" class="p-cat">{{ p.category }}</span>
          <span class="p-time">{{ formatDate(p.created_at) }}</span>
        </div>
        <h3 class="p-title">{{ p.title }}</h3>
        <p class="p-body">{{ truncate(p.body, 200) }}</p>
        <div class="p-foot">
          <span class="p-user">@{{ p.user?.username || p.user?.realName || '—' }}</span>
          <div class="p-actions">
            <button v-if="p.status === 'pending_review'" class="btn-publish" @click="publish(p.id)">✓ 发布</button>
            <button v-if="p.status === 'pending_review'" class="btn-reject" @click="reject(p.id)">✕ 拒绝</button>
            <span v-if="p.status === 'published'" class="hint">已发布</span>
            <span v-if="p.status === 'rejected'" class="hint">已拒绝</span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="hasMore" class="load-more">
      <button @click="loadMore" class="btn-outline">加载更多</button>
    </div>

    <!-- 批量 -->
    <div class="bulk-bar" v-if="pendingCount > 0">
      <span>📋 {{ pendingCount }} 条待审核</span>
      <button class="btn-primary" @click="bulkPublish">一键发布全部</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import api from '@/api/client'
import EmptyState from '@/components/EmptyState.vue'

interface Post {
  id: string
  title: string
  body: string
  category?: string
  status: string
  created_at?: string
  published_at?: string
  user?: { username?: string; realName?: string; role?: string }
}

const posts = ref<Post[]>([])
const loading = ref(true)
const currentFilter = ref('全部')
const page = ref(1)
const hasMore = ref(false)
const total = ref(0)

const pendingCount = computed(() => posts.value.filter(p => p.status === 'pending_review').length)

function statusLabel(s: string) {
  return { pending_review: '待审核', published: '已发布', rejected: '已拒绝' }[s] || s
}
function truncate(s: string, n: number) { return s.length > n ? s.slice(0, n) + '…' : s }
function formatDate(s?: string) { return s ? s.slice(0, 10) : '' }

async function fetchList() {
  loading.value = true
  try {
    const params: any = { page_size: 20 }
    if (currentFilter.value !== '全部') params.status = currentFilter.value
    const data: any = await api.get('/admin/community', { params })
    posts.value = Array.isArray(data) ? data : (data?.items || [])
    total.value = data?.total || 0
    hasMore.value = total.value > posts.value.length
  } catch { /* 静默 */ }
  loading.value = false
}

async function publish(id: string) {
  await api.post(`/admin/community/${id}/publish`)
  fetchList()
}
async function reject(id: string) {
  const note = prompt('拒绝原因（可选）：') || ''
  await api.post(`/admin/community/${id}/reject`, { note })
  fetchList()
}
async function bulkPublish() {
  const ids = posts.value.filter(p => p.status === 'pending_review').map(p => p.id)
  if (!ids.length) return
  await api.post('/admin/community/bulk-publish', { ids })
  fetchList()
}
async function loadMore() {
  page.value++
  const params: any = { page: page.value, page_size: 20 }
  if (currentFilter.value !== '全部') params.status = currentFilter.value
  const data: any = await api.get('/admin/community', { params })
  const items = Array.isArray(data) ? data : (data?.items || [])
  posts.value.push(...items)
  hasMore.value = total.value > posts.value.length
}

onMounted(fetchList)
</script>

<style lang="scss" scoped>
.community-admin { max-width: 1000px; }
.page-header { margin-bottom: 20px; h1 { margin: 0 0 4px; font-size: 24px; color: var(--navy); } p { margin: 0; color: var(--text-muted); font-size: 14px; } }

.filter-bar {
  padding: 14px 18px; display: flex; align-items: center; gap: 8px;
  margin-bottom: 20px;
  button {
    padding: 7px 16px; border-radius: 8px; font-size: 13px; font-weight: 500;
    color: var(--text-secondary);
    background: transparent; border: 1px solid var(--border);
    &:hover { background: #edf3f6; color: var(--navy); }
    &.active { background: var(--navy); color: white; border-color: var(--navy); }
  }
  .total { margin-left: auto; font-size: 13px; color: var(--text-muted); }
}

.post-list { display: flex; flex-direction: column; gap: 14px; }
.post-item {
  padding: 20px 22px;
  &.status-pending_review { border-left: 4px solid var(--warm-yellow); }
  &.status-published { border-left: 4px solid var(--green); }
  &.status-rejected { border-left: 4px solid #D68D85; }
}
.p-top { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.p-status { font-size: 11px; font-weight: 600; padding: 2px 10px; border-radius: 100px; }
.status-pending_review { background: #fff3cd; color: #856404; }
.status-published { background: #d4edda; color: #155724; }
.status-rejected { background: #f8d7da; color: #721c24; }
.p-cat { font-size: 11px; color: var(--navy); background: var(--fog-blue-gray); padding: 2px 8px; border-radius: 4px; }
.p-time { margin-left: auto; font-size: 12px; color: var(--text-muted); }

.p-title { margin: 0 0 6px; font-size: 16px; color: var(--navy); line-height: 1.4; }
.p-body { margin: 0 0 12px; font-size: 14px; color: var(--text-secondary); line-height: 1.6; white-space: pre-wrap; }
.p-foot { display: flex; align-items: center; gap: 12px; font-size: 13px; }
.p-user { color: var(--text-muted); }
.p-actions { margin-left: auto; display: flex; gap: 8px; align-items: center; }
.btn-publish {
  background: var(--green); color: white; font-size: 12px;
  padding: 6px 14px; border-radius: 8px; font-weight: 500;
}
.btn-reject {
  background: #D68D85; color: white; font-size: 12px;
  padding: 6px 14px; border-radius: 8px; font-weight: 500;
}
.hint { font-size: 12px; color: var(--text-muted); }

.btn-outline { border: 1px solid var(--navy); color: var(--navy); padding: 8px 20px; border-radius: 8px; font-weight: 500; font-size: 13px; text-decoration: none; }
.btn-primary { background: var(--gold); color: var(--navy); padding: 8px 20px; border-radius: 8px; font-weight: 600; font-size: 13px; }

.load-more { text-align: center; margin-top: 20px; }

.bulk-bar {
  position: sticky; bottom: 16px; max-width: 600px;
  margin: 28px auto 0; padding: 14px 22px;
  background: white; border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  display: flex; align-items: center; gap: 16px;
  span { font-size: 14px; color: var(--navy); font-weight: 500; }
}

.loading-sk { display: flex; flex-direction: column; gap: 14px; }
.sk-row {
  height: 90px; border-radius: var(--radius-md);
  background: linear-gradient(90deg, var(--border) 25%, #f0ece6 37%, var(--border) 63%);
  background-size: 400% 100%; animation: sk 1.4s ease infinite;
}
@keyframes sk { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }
</style>
