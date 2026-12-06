<template>
  <div class="projects">
    <header class="page-header">
      <h1>📋 项目管理</h1>
      <p class="subtitle">产品迭代看板 · P0 / P1 / P2</p>
    </header>

    <div v-if="error" class="error-banner">{{ error }}</div>

    <div v-if="loading && !phasesLoaded" class="loading">加载中...</div>
    <div v-else-if="!hasAnyTasks" class="empty card">暂无项目任务</div>
    <template v-else>
      <!-- Phase Tabs -->
      <div class="phase-tabs">
        <button
          v-for="p in phases" :key="p.key"
          :class="['phase-tab', { active: currentPhase === p.key }]"
          @click="currentPhase = p.key"
        >{{ p.label }} <span class="tab-count">{{ (phaseCounts as any)[p.key] || 0 }}</span></button>
      </div>

      <!-- Status Columns -->
      <div class="kanban">
        <div v-for="col in statusColumns" :key="col.key" class="kanban-col">
          <div class="col-header">
            <span :class="['col-dot', col.dotClass]"></span>
            <span class="col-title">{{ col.label }}</span>
            <span class="col-count">{{ (currentTasks || []).filter(t => t.status === col.key).length }}</span>
          </div>
          <div class="col-body">
            <div
              v-for="t in (currentTasks || []).filter(t => t.status === col.key)"
              :key="t.id"
              class="card task-card"
              :class="priorityClass(t.priority)"
            >
              <div class="task-title">{{ t.title }}</div>
              <div class="task-meta">
                <span v-if="t.owner" class="tag">👤 {{ t.owner }}</span>
                <span v-if="t.priority" :class="['tag', priorityTagClass(t.priority)]">优先级 {{ t.priority }}</span>
              </div>
              <div class="task-links">
                <a v-if="t.github_url" :href="t.github_url" target="_blank" class="link">🔗 GitHub</a>
                <a v-if="t.issue_url" :href="t.issue_url" target="_blank" class="link">📋 Issue</a>
              </div>
              <div v-if="t.description" class="task-desc">{{ t.description }}</div>
            </div>
            <div v-if="(currentTasks || []).filter(t => t.status === col.key).length === 0" class="col-empty">—</div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import api from '@/api/client'

interface ProjectTask {
  id: string | number
  title: string
  status?: string
  priority?: string
  owner?: string
  phase?: string
  github_url?: string
  issue_url?: string
  description?: string
}

interface ProjectsData {
  p0?: ProjectTask[]
  p1?: ProjectTask[]
  p2?: ProjectTask[]
}

const phases = [
  { key: 'p0', label: 'P0 · 当前迭代' },
  { key: 'p1', label: 'P1 · 中短期' },
  { key: 'p2', label: 'P2 · 长期规划' },
]

const statusColumns = [
  { key: 'todo', label: '待办', dotClass: 'dot-todo' },
  { key: 'in_progress', label: '进行中', dotClass: 'dot-progress' },
  { key: 'blocked', label: '阻塞', dotClass: 'dot-blocked' },
  { key: 'done', label: '已完成', dotClass: 'dot-done' },
]

const allTasks = ref<ProjectsData>({})
const loading = ref(false)
const error = ref('')
const currentPhase = ref('p0')

const phasesLoaded = computed(() =>
  (allTasks.value.p0?.length || 0) + (allTasks.value.p1?.length || 0) + (allTasks.value.p2?.length || 0) > 0
)

const hasAnyTasks = computed(() => phasesLoaded.value)

const phaseCounts = computed(() => ({
  p0: allTasks.value.p0?.length || 0,
  p1: allTasks.value.p1?.length || 0,
  p2: allTasks.value.p2?.length || 0,
}))

const currentTasks = computed<ProjectTask[] | null>(() => {
  const list = (allTasks.value as any)[currentPhase.value]
  return Array.isArray(list) ? list : null
})

function priorityClass(p?: string) {
  const map: Record<string, string> = {
    P0: 'prio-p0', P1: 'prio-p1', P2: 'prio-p2', P3: 'prio-p3',
  }
  return map[(p || '').toUpperCase()] || ''
}
function priorityTagClass(p?: string) {
  const map: Record<string, string> = {
    P0: 'tag-p0', P1: 'tag-p1', P2: 'tag-p2',
  }
  return map[(p || '').toUpperCase()] || ''
}

async function loadList() {
  loading.value = true
  error.value = ''
  try {
    const data = await api.get('/admin/projects') as any
    if (Array.isArray(data)) {
      // 如果是扁平数组，尝试按 phase 分组
      const grouped: ProjectsData = { p0: [], p1: [], p2: [] }
      data.forEach((t: ProjectTask) => {
        const phase = (t.phase || 'p0').toLowerCase()
        if (phase === 'p1') (grouped.p1 as any[]).push(t)
        else if (phase === 'p2') (grouped.p2 as any[]).push(t)
        else (grouped.p0 as any[]).push(t)
      })
      allTasks.value = grouped
    } else {
      allTasks.value = data || {}
    }
  } catch (e: any) {
    error.value = e.message || '加载项目看板失败'
  } finally {
    loading.value = false
  }
}

onMounted(() => { loadList() })
</script>

<style lang="scss" scoped>
.projects { max-width: 1400px; }
.page-header { margin-bottom: 24px;
  h1 { margin: 0 0 4px; font-size: 24px; color: var(--midnight-blue); }
  .subtitle { margin: 0; color: var(--text-muted); font-size: 14px; }
}
.error-banner {
  background: #f8d7da; color: #721c24;
  padding: 10px 16px; border-radius: var(--radius-sm);
  margin-bottom: 16px; border: 1px solid #f5c6cb;
}
.loading, .empty { text-align: center; padding: 40px; color: var(--text-muted); }
.empty.card { padding: 40px; }

.phase-tabs {
  display: flex; gap: 8px; margin-bottom: 20px; border-bottom: 1px solid var(--border); padding-bottom: 12px;
}
.phase-tab {
  background: transparent; color: var(--text-secondary);
  border: 1px solid transparent; padding: 8px 20px; font-size: 14px;
  border-radius: var(--radius-sm);
  display: inline-flex; align-items: center; gap: 6px;
  &.active {
    background: var(--midnight-blue); color: white; border-color: var(--midnight-blue);
  }
}
.tab-count {
  background: rgba(255,255,255,0.2); padding: 1px 8px;
  border-radius: 10px; font-size: 12px;
  .phase-tab:not(.active) & { background: var(--fog-blue-gray); color: var(--midnight-blue); }
}

.kanban {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
.kanban-col {
  background: var(--bg-card); border-radius: var(--radius-md);
  border: 1px solid var(--border); padding: 12px; display: flex; flex-direction: column;
}
.col-header {
  display: flex; align-items: center; gap: 8px; padding: 6px 8px 12px; font-weight: 600;
  border-bottom: 1px solid var(--border); margin-bottom: 12px;
}
.col-dot {
  width: 10px; height: 10px; border-radius: 50%;
  &.dot-todo { background: var(--fog-blue-gray); }
  &.dot-progress { background: var(--medical-blue); }
  &.dot-blocked { background: var(--life-coral); }
  &.dot-done { background: var(--clinical-green); }
}
.col-title { flex: 1; font-size: 14px; color: var(--midnight-blue); }
.col-count { font-size: 12px; color: var(--text-muted); }
.col-body { display: flex; flex-direction: column; gap: 10px; min-height: 60px; }
.col-empty { text-align: center; color: var(--fog-blue-gray); font-size: 20px; padding: 16px; }

.task-card {
  padding: 14px; border-left: 3px solid var(--medical-blue);
  &.prio-p0 { border-left-color: var(--life-coral); }
  &.prio-p1 { border-left-color: var(--warm-yellow); }
  &.prio-p2 { border-left-color: var(--clinical-green); }
  &.prio-p3 { border-left-color: var(--fog-blue-gray); }
  .task-title { font-size: 14px; font-weight: 600; margin-bottom: 8px; color: var(--midnight-blue); }
  .task-meta { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .task-links { display: flex; gap: 12px; margin-bottom: 6px;
    .link { font-size: 12px; color: var(--medical-blue); }
  }
  .task-desc {
    font-size: 12px; color: var(--text-muted);
    display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
  }
}

.tag-p0 { background: #f8d7da; color: #721c24; }
.tag-p1 { background: #fff3cd; color: #856404; }
.tag-p2 { background: #d4edda; color: #155724; }
</style>
