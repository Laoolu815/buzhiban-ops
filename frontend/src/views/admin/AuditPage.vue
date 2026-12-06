<template>
  <div class="audit">
    <header class="page-header">
      <h1>🔍 医学审核中心</h1>
      <p class="subtitle">审核时间线与状态流转日志</p>
    </header>

    <div v-if="error" class="error-banner">{{ error }}</div>

    <div class="toolbar card">
      <div class="filters">
        <button
          v-for="t in targetOptions" :key="t.value"
          :class="['filter-btn', { active: currentFilter === t.value }]"
          @click="currentFilter = t.value; loadList()"
        >{{ t.label }}</button>
      </div>
    </div>

    <div v-if="loading && logs.length === 0" class="loading">加载中...</div>
    <div v-else-if="logs.length === 0" class="empty card">暂无审核日志</div>
    <div v-else class="timeline">
      <div v-for="log in logs" :key="log.id" class="timeline-item">
        <div class="timeline-dot" :class="dotClass(log.action)"></div>
        <div class="timeline-content card">
          <div class="timeline-header">
            <span class="timeline-time">{{ formatTime(log.created_at) }}</span>
            <span class="timeline-type">[{{ log.target_type || '—' }} #{{ log.target_id || '—' }}]</span>
          </div>
          <div class="timeline-body">
            <span v-if="log.from_status || log.to_status" class="status-flow">
              <span :class="['badge', statusBadgeClass(log.from_status)]">{{ statusLabel(log.from_status) }}</span>
              <span class="arrow">→</span>
              <span :class="['badge', statusBadgeClass(log.to_status)]">{{ statusLabel(log.to_status) }}</span>
            </span>
            <span v-else class="timeline-action">{{ log.action || '—' }}</span>
          </div>
          <div class="timeline-footer">
            <span class="operator">👤 {{ log.operator || '未知操作者' }}</span>
            <span v-if="log.note" class="note">📝 {{ log.note }}</span>
          </div>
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

interface AuditLog {
  id: string | number
  target_type?: string
  target_id?: string | number
  action?: string
  from_status?: string
  to_status?: string
  operator?: string
  note?: string
  created_at?: string
}

const targetOptions = [
  { label: '全部', value: '' },
  { label: '文章', value: 'article' },
  { label: '资源', value: 'resource' },
]

const logs = ref<AuditLog[]>([])
const currentFilter = ref('')
const page = ref(1)
const total = ref(0)
const loading = ref(false)
const error = ref('')

const hasMore = computed(() => logs.value.length < total.value)

function statusLabel(s?: string) {
  const map: Record<string, string> = {
    draft: '草稿', pending_review: '待审核', reviewing: '审核中',
    published: '已发布', deprecated: '已弃用', rejected: '已驳回',
    pending_source_verification: '待核验来源', source_verified: '来源已核验',
    reviewed: '已审核',
  }
  return map[s || ''] || s || '—'
}
function statusBadgeClass(s?: string) {
  const map: Record<string, string> = {
    draft: 'badge-draft', pending_review: 'badge-pending', reviewing: 'badge-pending',
    published: 'badge-published', deprecated: 'badge-rejected', rejected: 'badge-rejected',
    pending_source_verification: 'badge-pending', source_verified: 'badge-verified',
    reviewed: 'badge-reviewed',
  }
  return map[s || ''] || 'badge-draft'
}
function dotClass(action?: string) {
  if (!action) return 'dot-default'
  if (action.includes('approve') || action === 'publish') return 'dot-success'
  if (action.includes('reject')) return 'dot-danger'
  return 'dot-info'
}
function formatTime(t?: string) {
  if (!t) return '—'
  try { return new Date(t).toLocaleString('zh-CN') } catch { return t }
}

async function loadList() {
  loading.value = true
  error.value = ''
  page.value = 1
  try {
    const params: any = { page: page.value, page_size: 30 }
    if (currentFilter.value) params.target_type = currentFilter.value
    const data = await api.get('/admin/audit', { params }) as any
    const items = Array.isArray(data) ? data : data?.items || []
    logs.value = items
    total.value = data?.total ?? items.length
  } catch (e: any) {
    error.value = e.message || '加载审核日志失败'
  } finally {
    loading.value = false
  }
}

async function loadMore() {
  if (loading.value) return
  loading.value = true
  page.value++
  try {
    const params: any = { page: page.value, page_size: 30 }
    if (currentFilter.value) params.target_type = currentFilter.value
    const data = await api.get('/admin/audit', { params }) as any
    const items = Array.isArray(data) ? data : data?.items || []
    logs.value.push(...items)
    total.value = data?.total ?? items.length
  } catch (e: any) {
    error.value = e.message || '加载更多失败'
  } finally {
    loading.value = false
  }
}

onMounted(() => { loadList() })
</script>

<style lang="scss" scoped>
.audit { max-width: 900px; }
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
  padding: 16px 20px; margin-bottom: 24px;
  display: flex; justify-content: space-between; align-items: center;
}
.filters { display: flex; gap: 8px; }
.filter-btn {
  background: transparent; color: var(--text-secondary);
  border: 1px solid var(--border); padding: 6px 14px; font-size: 13px;
  &.active { background: var(--medical-blue); color: white; border-color: var(--medical-blue); }
}
.loading, .empty { text-align: center; padding: 40px; color: var(--text-muted); }
.empty.card { padding: 40px; }

.timeline {
  position: relative;
  padding-left: 28px;
  &::before {
    content: ''; position: absolute; left: 8px; top: 8px; bottom: 8px;
    width: 2px; background: var(--fog-blue-gray);
  }
}
.timeline-item { position: relative; margin-bottom: 16px; }
.timeline-dot {
  position: absolute; left: -24px; top: 18px;
  width: 14px; height: 14px; border-radius: 50%;
  border: 2px solid white; box-shadow: var(--shadow-sm);
  &.dot-default { background: var(--fog-blue-gray); }
  &.dot-info { background: var(--medical-blue); }
  &.dot-success { background: var(--clinical-green); }
  &.dot-danger { background: var(--life-coral); }
}
.timeline-content {
  padding: 16px 20px;
}
.timeline-header {
  display: flex; gap: 12px; align-items: center; margin-bottom: 8px;
  .timeline-time { font-size: 13px; color: var(--text-muted); }
  .timeline-type { font-size: 12px; color: var(--medical-blue); font-weight: 500; }
}
.timeline-body {
  margin-bottom: 8px;
  .status-flow { display: inline-flex; gap: 6px; align-items: center; flex-wrap: wrap; }
  .arrow { color: var(--text-muted); }
  .timeline-action { font-size: 14px; color: var(--text-primary); }
}
.timeline-footer {
  display: flex; gap: 16px; font-size: 12px; color: var(--text-muted); flex-wrap: wrap;
}
.load-more { text-align: center; margin-top: 20px; }
</style>
