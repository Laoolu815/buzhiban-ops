<template>
  <div class="dashboard">
    <header class="page-header">
      <h1>运营驾驶舱</h1>
      <p class="subtitle">实时数据总览 · {{ today }}</p>
    </header>

    <div v-if="error" class="error-banner">{{ error }}</div>

    <!-- 核心指标卡片 -->
    <section class="stat-grid">
      <div class="card stat-card">
        <div class="stat-label">📝 草稿</div>
        <div class="stat-value">{{ dashboard?.articles?.draft ?? 0 }}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-label">⏳ 待审核</div>
        <div class="stat-value">{{ dashboard?.articles?.pending_review ?? 0 }}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-label">✅ 已发布文章</div>
        <div class="stat-value">{{ dashboard?.articles?.published ?? 0 }}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-label">📚 待核验来源</div>
        <div class="stat-value">{{ dashboard?.resources?.pending_source_verification ?? 0 }}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-label">🔍 待资源审核</div>
        <div class="stat-value">{{ dashboard?.resources?.pending_review ?? 0 }}</div>
      </div>
      <div class="card stat-card highlight">
        <div class="stat-label">🔎 待处理审核</div>
        <div class="stat-value">{{ dashboard?.audit?.pending ?? 0 }}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-label">📅 本周待排期</div>
        <div class="stat-value">{{ dashboard?.schedule?.this_week ?? 0 }}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-label">💬 待处理反馈</div>
        <div class="stat-value">{{ dashboard?.feedback?.pending ?? 0 }}</div>
      </div>
    </section>

    <!-- 运营数据区 -->
    <section class="card ops-data">
      <h3>📈 运营数据</h3>
      <div class="ops-placeholder">
        <span class="placeholder">未知</span>
        <span class="placeholder-sep">·</span>
        <span class="placeholder-hint">待接入</span>
      </div>
    </section>

    <!-- 最近审核日志 -->
    <section class="card audit-log">
      <h3>🔍 最近审核日志</h3>
      <div v-if="auditLogs.length === 0" class="empty">暂无记录</div>
      <ul v-else class="audit-list">
        <li v-for="log in auditLogs" :key="log.id" class="audit-item">
          <span class="audit-time">{{ formatTime(log.created_at) }}</span>
          <span class="audit-type">[{{ log.target_type || '—' }}]</span>
          <span class="audit-action">{{ log.action || '—' }}</span>
          <span class="audit-user">by {{ log.operator || '—' }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import api from '@/api/client'

interface DashboardData {
  articles?: { draft?: number; pending_review?: number; published?: number; deprecated?: number }
  resources?: { pending_source_verification?: number; source_verified?: number; pending_review?: number; reviewed?: number }
  audit?: { pending?: number; reviewing?: number; reviewed?: number }
  schedule?: { this_week?: number; published?: number }
  feedback?: { pending?: number; resolved?: number }
  project_tasks?: { p0_done?: number; p1?: number; p2?: number }
}

interface AuditLog {
  id: string | number
  target_type?: string
  action?: string
  operator?: string
  created_at?: string
}

const dashboard = ref<DashboardData | null>(null)
const auditLogs = ref<AuditLog[]>([])
const error = ref('')

const today = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

function formatTime(t?: string) {
  if (!t) return '—'
  try {
    const d = new Date(t)
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  } catch { return t }
}

onMounted(async () => {
  try {
    const data = await api.get('/admin/dashboard') as DashboardData
    dashboard.value = data
  } catch (e: any) {
    error.value = e.message || '加载驾驶舱数据失败'
  }

  try {
    const data = await api.get('/admin/audit', { params: { page_size: 5 } }) as any
    auditLogs.value = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : []
  } catch (e: any) {
    // 审计日志加载失败不影响主面板
  }
})
</script>

<style lang="scss" scoped>
.dashboard {
  max-width: 1200px;
}
.page-header {
  margin-bottom: 24px;
  h1 { margin: 0 0 4px; font-size: 24px; color: var(--midnight-blue); }
  .subtitle { margin: 0; color: var(--text-muted); font-size: 14px; }
}
.error-banner {
  background: #f8d7da; color: #721c24;
  padding: 10px 16px; border-radius: var(--radius-sm);
  margin-bottom: 16px; border: 1px solid #f5c6cb;
}
.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}
.stat-card {
  padding: 20px;
  .stat-label { font-size: 13px; color: var(--text-muted); margin-bottom: 8px; }
  .stat-value { font-size: 28px; font-weight: 700; color: var(--midnight-blue); }
  &.highlight {
    border-left: 4px solid var(--warm-yellow);
    .stat-value { color: #856404; }
  }
}
.ops-data {
  padding: 24px;
  margin-bottom: 24px;
  h3 { margin: 0 0 16px; font-size: 16px; color: var(--midnight-blue); }
}
.ops-placeholder {
  display: flex; align-items: center; gap: 12px;
  padding: 40px 0; justify-content: center;
  .placeholder { font-size: 32px; font-weight: 700; color: var(--fog-blue-gray); }
  .placeholder-sep { color: var(--border); }
  .placeholder-hint { font-size: 14px; color: var(--text-muted); }
}
.audit-log {
  padding: 24px;
  h3 { margin: 0 0 16px; font-size: 16px; color: var(--midnight-blue); }
}
.empty { text-align: center; color: var(--text-muted); padding: 24px; }
.audit-list { list-style: none; padding: 0; margin: 0; }
.audit-item {
  display: flex; gap: 12px; align-items: center;
  padding: 10px 0; border-bottom: 1px solid var(--border);
  font-size: 13px;
  &:last-child { border-bottom: none; }
  .audit-time { color: var(--text-muted); flex-shrink: 0; min-width: 90px; }
  .audit-type { color: var(--medical-blue); font-weight: 500; }
  .audit-action { color: var(--text-primary); flex: 1; }
  .audit-user { color: var(--text-muted); font-size: 12px; }
}
</style>
