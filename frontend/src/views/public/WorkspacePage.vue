<template>
  <div class="v3-workspace">
    <div class="page-heading">
      <div class="icon-tile tone-teal"><V3Icon name="workspace" /></div>
      <div>
        <h1>我的工作台</h1>
        <p>把喜欢的资源、个人任务、清单进度和学习笔记留在这里。</p>
      </div>
    </div>

    <div class="notice">
      <V3Icon name="info" />
      <span>收藏、清单、任务与笔记仅存储在当前浏览器，不同步到服务器。清除浏览器数据可能导致记录丢失。请勿输入患者或其他敏感个人信息。</span>
    </div>

    <div class="detail-actions" style="margin: 0 0 15px">
      <router-link v-if="authStore.isLoggedIn" to="/me" class="secondary btn-sm">
        <V3Icon name="user" /> 个人中心
      </router-link>
      <router-link v-else to="/login" class="secondary btn-sm">
        <V3Icon name="user" /> 登录账号
      </router-link>
      <button type="button" class="secondary btn-sm" @click="exportState">
        <V3Icon name="download" /> 导出个人数据
      </button>
      <button type="button" class="secondary btn-sm" @click="clearState">清空本地记录</button>
    </div>

    <div class="dashboard-grid">
      <!-- 个人任务 -->
      <section class="panel">
        <h3>个人任务</h3>
        <p>{{ doneCount }} / {{ v3State.tasks.length }} 项已完成</p>
        <form class="task-form" @submit.prevent="onAddTask">
          <input
            v-model="taskText"
            class="field"
            maxlength="100"
            aria-label="新任务"
            placeholder="新增学习或工作组织任务"
            required
          />
          <button class="primary btn-sm" type="submit"><V3Icon name="plus" /> 添加</button>
        </form>
        <template v-if="v3State.tasks.length">
          <div v-for="t in v3State.tasks" :key="t.id" class="task-row" :class="{ done: t.done }">
            <input :id="`task-${t.id}`" type="checkbox" :checked="t.done" @change="onToggleTask(t.id, ($event.target as HTMLInputElement).checked)" />
            <label :for="`task-${t.id}`">{{ t.text }}</label>
            <button type="button" class="plain-icon" aria-label="删除任务" @click="removeTask(t.id)">
              <V3Icon name="trash" />
            </button>
          </div>
        </template>
        <div v-else class="empty">
          <V3Icon name="check" />
          <strong>暂无任务</strong>
          添加一个今天可以完成的小目标。
        </div>
      </section>

      <!-- 清单进度 -->
      <section class="panel">
        <h3>清单进度</h3>
        <p>继续之前已开始的自查清单。</p>
        <template v-if="checks.length">
          <div class="checklist-summary">
            <button v-for="c in checks" :key="c.item.id" type="button" @click="openDetail(c.item.id)">
              <strong>{{ c.item.title }}</strong>
              <small>{{ c.count }}/{{ c.total }}</small>
              <div class="progress"><span :style="{ width: `${Math.round((c.count / c.total) * 100)}%` }"></span></div>
            </button>
          </div>
        </template>
        <div v-else class="empty">
          <V3Icon name="file" />
          <strong>尚未开始清单</strong>
          在临床工具库或科研助手中开启一份清单。
        </div>
        <router-link class="link-btn" to="/tools">查看临床工具库 <V3Icon name="chevron" /></router-link>
      </section>

      <!-- 学习笔记 -->
      <section class="panel">
        <h3>学习笔记</h3>
        <p>本地纯文本，适合记录学习问题和资料出处。</p>
        <label for="notes-text" class="result-meta">个人笔记（不得记录患者资料）</label>
        <textarea id="notes-text" v-model="notes" class="field" rows="5" maxlength="20000" placeholder="今天学到的内容…"></textarea>
        <div class="detail-actions">
          <button type="button" class="primary btn-sm" @click="saveNotes(notes)">保存笔记</button>
        </div>
      </section>

      <!-- 我的收藏 -->
      <section class="panel">
        <h3>我的收藏</h3>
        <p>{{ favRows.length }} 项收藏，随时回到常用资源。</p>
        <template v-if="favRows.length">
          <div v-for="f in favRows" :key="f.id" class="task-row">
            <router-link v-if="f.to" :to="f.to" style="flex: 1; min-width: 0">
              <strong style="font-size: 13px">{{ f.title }}</strong>
              <small style="display: block; color: var(--muted)">{{ f.type }}</small>
            </router-link>
            <button v-else type="button" style="flex: 1; min-width: 0; text-align: left; background: none; border: 0; padding: 0" @click="openDetail(f.id)">
              <strong style="font-size: 13px">{{ f.title }}</strong>
              <small style="display: block; color: var(--muted)">{{ f.type }}</small>
            </button>
            <button type="button" class="plain-icon" aria-label="取消收藏" @click="toggleFavorite(f.id)">
              <V3Icon name="star" />
            </button>
          </div>
        </template>
        <div v-else class="empty">
          <V3Icon name="star" />
          <strong>还没有收藏</strong>
          在任意资源卡片右上角点击星标即可收藏。
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import V3Icon from '@/components/V3Icon.vue'
import { findLocal } from '@/content/v3Data'
import {
  v3State, persist, exportState, clearState, saveNotes,
  addTask, removeTask, toggleFavorite, openDetail,
} from '@/utils/v3Store'
import {
  ensurePublicData, resources, articles, publicDataLoading, RES_TYPE_LABEL, articleCategoryName,
} from '@/composables/usePublicData'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const taskText = ref('')
const notes = ref(v3State.notes)

const doneCount = computed(() => v3State.tasks.filter(t => t.done).length)

const onAddTask = () => {
  if (!taskText.value.trim()) return
  addTask(taskText.value)
  taskText.value = ''
}

const onToggleTask = (id: string, checked: boolean) => {
  const t = v3State.tasks.find(x => x.id === id)
  if (!t) return
  t.done = checked
  persist()
}

interface FavRow { id: string; title: string; type: string; to?: string }

const favRows = computed<FavRow[]>(() => {
  const rows: FavRow[] = []
  for (const id of v3State.favorites) {
    const local = findLocal(id)
    if (local) { rows.push({ id, title: local.title, type: local.type }); continue }
    const r = resources.value.find(x => x.id === id)
    if (r) { rows.push({ id, title: r.title, type: RES_TYPE_LABEL[r.type || ''] || '平台资源', to: `/tools/${id}` }); continue }
    const a = articles.value.find(x => x.id === id)
    if (a) { rows.push({ id, title: a.title, type: articleCategoryName(a), to: `/learn/article/${id}` }); continue }
    if (!publicDataLoading.value) rows.push({ id, title: '已收藏条目', type: '本地记录' })
  }
  return rows
})

interface CheckRow { item: { id: string; title: string; items?: string[] }; count: number; total: number }

const checks = computed<CheckRow[]>(() => {
  const rows: CheckRow[] = []
  for (const [id, answers] of Object.entries(v3State.checks)) {
    const item = findLocal(id)
    if (!item || item.kind !== 'checklist' || !Array.isArray(answers) || !answers.length) continue
    rows.push({ item: { id: item.id, title: item.title, items: item.items }, count: answers.length, total: item.items?.length || 1 })
  }
  return rows
})

onMounted(() => { ensurePublicData() })
</script>
