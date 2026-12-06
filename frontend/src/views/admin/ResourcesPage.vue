<template>
  <div class="resources">
    <header class="page-header">
      <h1>📚 临床资源管理</h1>
      <p class="subtitle">文献、指南、工具的来源核验与审核</p>
    </header>

    <div v-if="error" class="error-banner">{{ error }}</div>

    <div class="toolbar card">
      <div class="filters">
        <button
          v-for="s in statusOptions" :key="s.value"
          :class="['filter-btn', { active: currentFilter === s.value }]"
          @click="currentFilter = s.value; loadList()"
        >{{ s.label }}</button>
      </div>
    </div>

    <div v-if="loading && resources.length === 0" class="loading">加载中...</div>
    <div v-else-if="resources.length === 0" class="empty card">暂无资源</div>
    <div v-else class="resource-list">
      <div v-for="r in resources" :key="r.id" class="card resource-card">
        <div class="resource-top">
          <h3 class="resource-title">{{ r.title || '(无标题)' }}</h3>
          <span :class="['badge', statusBadgeClass(r.review_status)]">{{ statusLabel(r.review_status) }}</span>
        </div>
        <div class="resource-meta">
          <span v-if="r.resource_type" class="tag">📄 {{ r.resource_type }}</span>
          <span v-if="r.source" class="tag">🔗 {{ r.source }}</span>
          <span v-if="r.source_verified_at" class="meta-time">来源已核验</span>
          <span v-else class="meta-time meta-warn">待核验来源</span>
        </div>
        <div class="resource-desc" v-if="r.description">{{ r.description }}</div>
        <div class="resource-actions">
          <button
            v-if="r.review_status === 'pending_source_verification'"
            class="btn-outline btn-sm"
            :disabled="verifying === r.id"
            @click="verifySource(r.id)"
          >{{ verifying === r.id ? '核验中...' : '✅ 核验来源' }}</button>

          <button
            v-if="r.review_status === 'pending_review' || r.review_status === 'source_verified'"
            class="btn-primary btn-sm"
            :disabled="reviewing === r.id"
            @click="reviewResource(r.id, 'approve')"
          >{{ reviewing === r.id && lastAction === 'approve' ? '通过中...' : '✔ 审核通过' }}</button>

          <button
            v-if="r.review_status === 'pending_review' || r.review_status === 'source_verified'"
            class="btn-outline btn-sm btn-danger"
            :disabled="reviewing === r.id"
            @click="reviewResource(r.id, 'reject')"
          >{{ reviewing === r.id && lastAction === 'reject' ? '驳回中...' : '✖ 驳回' }}</button>

          <button
            v-if="r.review_status === 'reviewed'"
            class="btn-ghost btn-sm"
            disabled
          >已审核</button>
        </div>
      </div>
    </div>

    <div v-if="hasMore" class="load-more">
      <button class="btn-outline" @click="loadMore" :disabled="loading">
        {{ loading ? '加载中...' : '加载更多' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import api from '@/api/client'

interface Resource {
  id: string | number
  title: string
  review_status: string
  resource_type?: string
  source?: string
  description?: string
  source_verified_at?: string
}

const statusOptions = [
  { label: '全部', value: '' },
  { label: '待核验来源', value: 'pending_source_verification' },
  { label: '来源已核验', value: 'source_verified' },
  { label: '待审核', value: 'pending_review' },
  { label: '已审核', value: 'reviewed' },
]

const resources = ref<Resource[]>([])
const currentFilter = ref('')
const page = ref(1)
const total = ref(0)
const loading = ref(false)
const error = ref('')
const verifying = ref<string | number | null>(null)
const reviewing = ref<string | number | null>(null)
const lastAction = ref<string>('')

const hasMore = computed(() => resources.value.length < total.value)

function statusLabel(s?: string) {
  const map: Record<string, string> = {
    pending_source_verification: '待核验来源',
    source_verified: '来源已核验',
    pending_review: '待审核',
    reviewed: '已审核',
    published: '已发布',
    rejected: '已驳回',
  }
  return map[s || ''] || s || '—'
}
function statusBadgeClass(s?: string) {
  const map: Record<string, string> = {
    pending_source_verification: 'badge-pending',
    source_verified: 'badge-verified',
    pending_review: 'badge-pending',
    reviewed: 'badge-reviewed',
    published: 'badge-published',
    rejected: 'badge-rejected',
  }
  return map[s || ''] || 'badge-draft'
}

async function loadList() {
  loading.value = true
  error.value = ''
  page.value = 1
  try {
    const params: any = { page: page.value, page_size: 20 }
    if (currentFilter.value) params.review_status = currentFilter.value
    const data = await api.get('/admin/resources', { params }) as any
    const items = Array.isArray(data) ? data : data?.items || []
    resources.value = items
    total.value = data?.total ?? items.length
  } catch (e: any) {
    error.value = e.message || '加载资源列表失败'
  } finally {
    loading.value = false
  }
}

async function loadMore() {
  if (loading.value) return
  loading.value = true
  page.value++
  try {
    const params: any = { page: page.value, page_size: 20 }
    if (currentFilter.value) params.review_status = currentFilter.value
    const data = await api.get('/admin/resources', { params }) as any
    const items = Array.isArray(data) ? data : data?.items || []
    resources.value.push(...items)
    total.value = data?.total ?? items.length
  } catch (e: any) {
    error.value = e.message || '加载更多失败'
  } finally {
    loading.value = false
  }
}

async function verifySource(id: string | number) {
  verifying.value = id
  error.value = ''
  try {
    await api.post(`/admin/resources/${id}/verify-source`)
    await loadList()
  } catch (e: any) {
    error.value = e.message || '核验来源失败'
  } finally {
    verifying.value = null
  }
}

async function reviewResource(id: string | number, action: 'approve' | 'reject') {
  reviewing.value = id
  lastAction.value = action
  error.value = ''
  try {
    await api.post(`/admin/resources/${id}/review`, { action })
    await loadList()
  } catch (e: any) {
    error.value = e.message || `${action === 'approve' ? '审核通过' : '驳回'}失败`
  } finally {
    reviewing.value = null
  }
}

onMounted(() => { loadList() })
</script>

<style lang="scss" scoped>
.resources { max-width: 1200px; }
.page-header { margin-bottom: 24px;
  h1 { margin: 0 0 4px; font-size: 24px; color: var(--midnight-blue); }
  .subtitle { margin: 0; color: var(--text-muted); font-size: 14px; }
}
.error-banner {
  background: #f8d7da; color: #721c24;
  padding: 10px 16px; border-radius: var(--radius-sm);
  margin-bottom: 16px; border: 1px solid #f5c6cb;
}
.toolbar {
  padding: 16px 20px; margin-bottom: 20px;
  display: flex; justify-content: space-between; align-items: center;
}
.filters { display: flex; gap: 8px; flex-wrap: wrap; }
.filter-btn {
  background: transparent; color: var(--text-secondary);
  border: 1px solid var(--border); padding: 6px 14px; font-size: 13px;
  &.active { background: var(--medical-blue); color: white; border-color: var(--medical-blue); }
}
.btn-sm { padding: 6px 12px; font-size: 13px; }
.btn-primary { background: var(--medical-blue); color: white;
  &:hover:not(:disabled) { background: var(--midnight-blue); }
}
.btn-danger { border-color: var(--life-coral); color: var(--life-coral);
  &:hover:not(:disabled) { background: var(--life-coral); color: white; }
}
.loading, .empty { text-align: center; padding: 40px; color: var(--text-muted); }
.empty.card { padding: 40px; }
.resource-list { display: grid; gap: 16px; }
.resource-card {
  padding: 20px;
  .resource-top {
    display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 10px;
  }
  .resource-title {
    margin: 0; font-size: 16px; font-weight: 600; color: var(--midnight-blue); flex: 1;
  }
  .resource-meta {
    display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 8px;
    .meta-time { font-size: 12px; color: var(--clinical-green); margin-left: auto; }
    .meta-warn { color: #856404; }
  }
  .resource-desc {
    font-size: 13px; color: var(--text-secondary); margin-bottom: 14px;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .resource-actions { display: flex; gap: 8px; flex-wrap: wrap; }
}
.load-more { text-align: center; margin-top: 20px; }
</style>
