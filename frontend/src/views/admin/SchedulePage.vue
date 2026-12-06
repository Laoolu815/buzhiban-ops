<template>
  <div class="schedule">
    <header class="page-header">
      <h1>📅 发布日历</h1>
      <p class="subtitle">内容发布排期管理</p>
    </header>

    <div v-if="error" class="error-banner">{{ error }}</div>

    <!-- 日历占位 -->
    <section class="card calendar-placeholder">
      <h3>{{ currentYear }}年 {{ currentMonth }}月</h3>
      <div class="calendar-grid">
        <div v-for="d in weekDays" :key="d" class="cal-header">{{ d }}</div>
        <div
          v-for="(cell, idx) in calendarCells"
          :key="idx"
          :class="['cal-cell', { outside: !cell.inMonth, today: cell.isToday, hasSchedule: cell.count > 0 }]"
          @click="cell.inMonth && (selectedDay = cell.day)"
        >
          <span class="day-num">{{ cell.inMonth ? cell.day : '' }}</span>
          <span v-if="cell.count > 0" class="count">{{ cell.count }}</span>
        </div>
      </div>
      <div class="cal-nav">
        <button class="btn-ghost" @click="prevMonth">← 上月</button>
        <button class="btn-ghost" @click="nextMonth">下月 →</button>
      </div>
    </section>

    <!-- 新建排期表单 -->
    <div class="toolbar card">
      <div class="toolbar-title">新建排期</div>
      <button class="btn-outline" @click="showForm = !showForm">
        {{ showForm ? '收起' : '+ 新建排期' }}
      </button>
    </div>

    <div v-if="showForm" class="card create-form">
      <div class="form-row">
        <label>内容ID</label>
        <input v-model="form.target_id" placeholder="文章或资源 ID" />
      </div>
      <div class="form-row">
        <label>发布平台</label>
        <input v-model="form.platform" placeholder="如：微信公众号 / 小红书 / 官网" />
      </div>
      <div class="form-row">
        <label>目标日期</label>
        <input type="date" v-model="form.publish_date" />
      </div>
      <button class="btn-primary" :disabled="!canSubmit || creating" @click="createSchedule">
        {{ creating ? '创建中...' : '创建排期' }}
      </button>
    </div>

    <!-- 排期列表 -->
    <div class="list-header">
      <h3>📋 排期列表</h3>
    </div>
    <div v-if="loading && schedules.length === 0" class="loading">加载中...</div>
    <div v-else-if="schedules.length === 0" class="empty card">暂无排期</div>
    <div v-else class="schedule-list">
      <div v-for="s in schedules" :key="s.id" class="card schedule-card">
        <div class="schedule-left">
          <div class="schedule-date">{{ formatDate(s.publish_date) }}</div>
          <div class="schedule-target">
            <span v-if="s.target_type" class="tag">{{ s.target_type }}</span>
            <span v-if="s.target_id">#{{ s.target_id }}</span>
          </div>
        </div>
        <div class="schedule-right">
          <div class="schedule-title">{{ s.title || s.content_preview || '(无标题)' }}</div>
          <div class="schedule-meta">
            <span v-if="s.platform" class="tag">🌐 {{ s.platform }}</span>
          </div>
          <span :class="['badge', badgeClass(s.status)]">{{ statusLabel(s.status) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import api from '@/api/client'

interface Schedule {
  id: string | number
  target_id?: string | number
  target_type?: string
  title?: string
  content_preview?: string
  platform?: string
  publish_date?: string
  status?: string
}

const schedules = ref<Schedule[]>([])
const loading = ref(false)
const creating = ref(false)
const error = ref('')
const showForm = ref(false)
const selectedDay = ref<number | null>(null)

const form = reactive({ target_id: '', platform: '', publish_date: '' })
const canSubmit = computed(() => form.target_id && form.publish_date)

// 日历状态
const now = new Date()
const year = ref(now.getFullYear())
const month = ref(now.getMonth())
const currentYear = computed(() => year.value)
const currentMonth = computed(() => month.value + 1)
const weekDays = ['日', '一', '二', '三', '四', '五', '六']

function prevMonth() {
  if (month.value === 0) { month.value = 11; year.value-- }
  else { month.value-- }
}
function nextMonth() {
  if (month.value === 11) { month.value = 0; year.value++ }
  else { month.value++ }
}

const scheduleCountMap = computed(() => {
  const map: Record<string, number> = {}
  schedules.value.forEach(s => {
    if (s.publish_date) {
      map[s.publish_date] = (map[s.publish_date] || 0) + 1
    }
  })
  return map
})

const calendarCells = computed(() => {
  const firstDay = new Date(year.value, month.value, 1).getDay()
  const daysInMonth = new Date(year.value, month.value + 1, 0).getDate()
  const prevMonthDays = new Date(year.value, month.value, 0).getDate()
  const cells: { day: number; inMonth: boolean; isToday: boolean; count: number }[] = []

  for (let i = firstDay - 1; i >= 0; i--) {
    const d = prevMonthDays - i
    cells.push({ day: d, inMonth: false, isToday: false, count: 0 })
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year.value}-${String(month.value + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const isToday = d === now.getDate() && month.value === now.getMonth() && year.value === now.getFullYear()
    cells.push({ day: d, inMonth: true, isToday, count: scheduleCountMap.value[dateStr] || 0 })
  }

  while (cells.length % 7 !== 0 || cells.length < 42) {
    cells.push({ day: 0, inMonth: false, isToday: false, count: 0 })
  }

  return cells
})

function statusLabel(s?: string) {
  const map: Record<string, string> = {
    scheduled: '已排期', published: '已发布', cancelled: '已取消',
  }
  return map[s || ''] || s || '—'
}
function badgeClass(s?: string) {
  const map: Record<string, string> = {
    scheduled: 'badge-pending', published: 'badge-published', cancelled: 'badge-rejected',
  }
  return map[s || ''] || 'badge-draft'
}
function formatDate(d?: string) {
  if (!d) return '—'
  try { return new Date(d).toLocaleDateString('zh-CN') } catch { return d }
}

async function loadList() {
  loading.value = true
  error.value = ''
  try {
    const data = await api.get('/admin/schedule') as any
    schedules.value = Array.isArray(data) ? data : data?.items || []
  } catch (e: any) {
    error.value = e.message || '加载排期列表失败'
  } finally {
    loading.value = false
  }
}

async function createSchedule() {
  if (!canSubmit.value) return
  creating.value = true
  error.value = ''
  try {
    await api.post('/admin/schedule', {
      target_id: form.target_id,
      platform: form.platform || undefined,
      publish_date: form.publish_date,
    })
    form.target_id = ''; form.platform = ''; form.publish_date = ''
    showForm.value = false
    await loadList()
  } catch (e: any) {
    error.value = e.message || '创建排期失败'
  } finally {
    creating.value = false
  }
}

onMounted(() => { loadList() })
</script>

<style lang="scss" scoped>
.schedule { max-width: 1200px; }
.page-header { margin-bottom: 24px;
  h1 { margin: 0 0 4px; font-size: 24px; color: var(--midnight-blue); }
  .subtitle { margin: 0; color: var(--text-muted); font-size: 14px; }
}
.error-banner {
  background: #f8d7da; color: #721c24;
  padding: 10px 16px; border-radius: var(--radius-sm);
  margin-bottom: 16px; border: 1px solid #f5c6cb;
}

.calendar-placeholder {
  padding: 24px; margin-bottom: 24px; position: relative;
  h3 { margin: 0 0 16px; font-size: 18px; color: var(--midnight-blue); }
}
.calendar-grid {
  display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px;
}
.cal-header {
  text-align: center; padding: 8px 0;
  font-size: 13px; color: var(--text-muted); font-weight: 500;
}
.cal-cell {
  aspect-ratio: 1; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  border: 1px solid var(--border); border-radius: var(--radius-sm);
  background: var(--bg-card); cursor: pointer; font-size: 14px;
  position: relative; transition: all 0.15s;
  &:hover:not(.outside) { border-color: var(--medical-blue); }
  &.outside { background: transparent; border: none; cursor: default; }
  &.today {
    background: var(--midnight-blue); color: white;
    .day-num { color: white; font-weight: 700; }
  }
  &.hasSchedule {
    border-color: var(--warm-yellow);
    .count { display: block; }
  }
  .day-num { color: var(--midnight-blue); font-weight: 500; }
  .count {
    display: none; margin-top: 2px;
    font-size: 10px; background: var(--warm-yellow);
    color: #1a1a1a; padding: 0 5px; border-radius: 8px;
  }
}
.cal-nav { margin-top: 16px; display: flex; gap: 8px; justify-content: flex-end; }

.toolbar {
  padding: 16px 20px; margin-bottom: 16px;
  display: flex; justify-content: space-between; align-items: center;
}
.toolbar-title { font-weight: 600; color: var(--midnight-blue); }
.create-form { padding: 24px; margin-bottom: 24px; }
.form-row { margin-bottom: 14px;
  label { display: block; font-size: 13px; color: var(--text-secondary); margin-bottom: 6px; }
  input, select { width: 100%; max-width: 400px; }
}
.btn-primary { background: var(--medical-blue); color: white;
  &:hover:not(:disabled) { background: var(--midnight-blue); }
}

.list-header { margin: 24px 0 12px;
  h3 { margin: 0; font-size: 16px; color: var(--midnight-blue); }
}
.loading, .empty { text-align: center; padding: 40px; color: var(--text-muted); }
.empty.card { padding: 40px; }
.schedule-list { display: grid; gap: 12px; }
.schedule-card {
  padding: 16px 20px; display: flex; gap: 20px; align-items: center;
  .schedule-left { flex-shrink: 0; min-width: 120px; }
  .schedule-date { font-size: 15px; font-weight: 600; color: var(--midnight-blue); }
  .schedule-target { margin-top: 4px; font-size: 12px; color: var(--text-muted); display: flex; gap: 6px; align-items: center; }
  .schedule-right { flex: 1; min-width: 0; }
  .schedule-title { font-weight: 500; margin-bottom: 4px; }
  .schedule-meta { display: flex; gap: 6px; margin-bottom: 6px; }
}
</style>
