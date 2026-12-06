<template>
  <div class="feedback">
    <header class="page-header">
      <h1>💬 用户反馈</h1>
      <p class="subtitle">收集与处理用户意见</p>
    </header>

    <div v-if="error" class="error-banner">{{ error }}</div>

    <div class="toolbar card">
      <div class="filters">
        <button
          v-for="s in statusOptions" :key="s.value"
          :class="['filter-btn', { active: currentFilter === s.value }]"
          @click="currentFilter = s.value"
        >{{ s.label }}</button>
      </div>
      <button class="btn-primary" @click="loadList" :disabled="loading">
        {{ loading ? '刷新中...' : '🔄 刷新' }}
      </button>
    </div>

    <div v-if="loading && feedbacks.length === 0" class="loading">加载中...</div>
    <div v-else-if="filteredFeedbacks.length === 0" class="empty card">
      {{ feedbacks.length === 0 ? '暂无反馈' : '没有符合条件的反馈' }}
    </div>
    <div v-else class="feedback-list">
      <div v-for="f in filteredFeedbacks" :key="f.id" class="card feedback-card">
        <div class="feedback-top">
          <div class="feedback-meta">
            <span class="tag">{{ f.feedback_type || '—' }}</span>
            <span v-if="f.source" class="tag">📍 {{ f.source }}</span>
            <span class="time">{{ formatTime(f.created_at) }}</span>
          </div>
          <span :class="['badge', f.status === 'resolved' ? 'badge-reviewed' : 'badge-pending']">
            {{ f.status === 'resolved' ? '已处理' : '待处理' }}
          </span>
        </div>
        <div class="feedback-content">{{ f.content || '(无内容)' }}</div>
        <div class="feedback-user" v-if="f.user_name || f.user_id">
          👤 {{ f.user_name || `用户 #${f.user_id}` }}
        </div>

        <div v-if="resolveNoteFor === f.id" class="resolve-form">
          <textarea
            v-model="resolveNote"
            placeholder="处理备注（可选）"
            rows="2"
          ></textarea>
          <div class="resolve-actions">
            <button class="btn-ghost btn-sm" @click="resolveNoteFor = null; resolveNote = ''">取消</button>
            <button
              class="btn-primary btn-sm"
              :disabled="resolving === f.id"
              @click="doResolve(f.id)"
            >{{ resolving === f.id ? '处理中...' : '确认处理' }}</button>
          </div>
        </div>

        <div v-else-if="f.status !== 'resolved'" class="feedback-actions">
          <button class="btn-outline btn-sm" @click="startResolve(f.id)">✅ 标记为已处理</button>
        </div>
        <div v-else class="resolved-info" v-if="f.resolved_at">
          ✔ 已处理 · {{ formatTime(f.resolved_at) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import api from '@/api/client'

interface Feedback {
  id: string | number
  feedback_type?: string
  content?: string
  source?: string
  status?: string
  user_id?: string | number
  user_name?: string
  created_at?: string
  resolved_at?: string
  resolution_note?: string
}

const statusOptions = [
  { label: '全部', value: '' },
  { label: '待处理', value: 'pending' },
  { label: '已处理', value: 'resolved' },
]

const feedbacks = ref<Feedback[]>([])
const loading = ref(false)
const error = ref('')
const currentFilter = ref('')
const resolving = ref<string | number | null>(null)
const resolveNoteFor = ref<string | number | null>(null)
const resolveNote = ref('')

const filteredFeedbacks = computed(() => {
  if (!currentFilter.value) return feedbacks.value
  return feedbacks.value.filter(f => f.status === currentFilter.value)
})

function formatTime(t?: string) {
  if (!t) return '—'
  try { return new Date(t).toLocaleString('zh-CN') } catch { return t }
}

function startResolve(id: string | number) {
  resolveNoteFor.value = id
  resolveNote.value = ''
}

async function loadList() {
  loading.value = true
  error.value = ''
  try {
    const data = await api.get('/admin/feedback') as any
    feedbacks.value = Array.isArray(data) ? data : data?.items || []
  } catch (e: any) {
    error.value = e.message || '加载反馈列表失败'
  } finally {
    loading.value = false
  }
}

async function doResolve(id: string | number) {
  resolving.value = id
  error.value = ''
  try {
    await api.post(`/admin/feedback/${id}/resolve`, {
      note: resolveNote.value.trim() || undefined,
    })
    resolveNoteFor.value = null
    resolveNote.value = ''
    await loadList()
  } catch (e: any) {
    error.value = e.message || '处理反馈失败'
  } finally {
    resolving.value = null
  }
}

onMounted(() => { loadList() })
</script>

<style lang="scss" scoped>
.feedback { max-width: 900px; }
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
.filters { display: flex; gap: 8px; }
.filter-btn {
  background: transparent; color: var(--text-secondary);
  border: 1px solid var(--border); padding: 6px 14px; font-size: 13px;
  &.active { background: var(--medical-blue); color: white; border-color: var(--medical-blue); }
}
.btn-primary { background: var(--medical-blue); color: white;
  &:hover:not(:disabled) { background: var(--midnight-blue); }
}
.btn-sm { padding: 6px 12px; font-size: 13px; }
.loading, .empty { text-align: center; padding: 40px; color: var(--text-muted); }
.empty.card { padding: 40px; }

.feedback-list { display: grid; gap: 14px; }
.feedback-card {
  padding: 20px;
  .feedback-top {
    display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 12px;
  }
  .feedback-meta { display: flex; gap: 6px; flex-wrap: wrap; align-items: center;
    .time { font-size: 12px; color: var(--text-muted); margin-left: auto; }
  }
  .feedback-content {
    font-size: 14px; line-height: 1.6; color: var(--text-primary);
    background: var(--warm-paper); padding: 12px; border-radius: var(--radius-sm);
    margin-bottom: 10px;
  }
  .feedback-user { font-size: 12px; color: var(--text-muted); margin-bottom: 12px; }
  .feedback-actions { display: flex; gap: 8px; }
  .resolved-info { font-size: 12px; color: var(--clinical-green); padding-top: 8px; border-top: 1px dashed var(--border); }
}
.resolve-form {
  border-top: 1px solid var(--border); padding-top: 12px;
  textarea { width: 100%; margin-bottom: 10px; }
  .resolve-actions { display: flex; gap: 8px; justify-content: flex-end; }
}
</style>
