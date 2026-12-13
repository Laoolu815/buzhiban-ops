<template>
  <div class="tools-page">
    <!-- 页标题 -->
    <div class="page-title">
      <span class="eyebrow">RESOURCE LIBRARY</span>
      <h1>模板 · 速查 · 句库</h1>
      <p>38 份资源 · 19 个科室 · 按科室分类 · 支持本机收藏（免登录）</p>
    </div>

    <!-- 搜索 -->
    <div class="searchbox">
      <span class="ico">🔍</span>
      <input v-model="q" @keyup.enter="onSearch" placeholder="搜索工具、模板、科室…" />
      <button class="btn primary" @click="onSearch">搜索</button>
    </div>

    <!-- Tab（全部 / 科室 / 收藏） -->
    <div class="chips">
      <button :class="['chip', {active: tab === 'all'}]" @click="tab = 'all'">全部</button>
      <button :class="['chip', {active: tab === 'dept'}]" @click="tab = 'dept'">按科室</button>
      <button :class="['chip', {active: tab === 'fav'}]" @click="tab = 'fav'">⭐ 已收藏 <span v-if="favIds.length">({{ favIds.length }})</span></button>
    </div>

    <div class="tool-layout">
      <!-- 科室侧栏 -->
      <div v-if="tab === 'dept'" class="dept-list">
        <button
          :class="{active: !activeDept}"
          @click="activeDept = null"
        >全部科室<small>{{ resources.length }}</small></button>
        <button
          v-for="d in departments"
          :key="d.id"
          :class="{active: activeDept === d.slug}"
          @click="activeDept = d.slug"
        >{{ d.name }}<small>{{ d.template_count || 0 }}</small></button>
      </div>

      <!-- 资源列表 -->
      <div class="resource-list">
        <div class="list-head">
          <h3>{{ tab === 'all' ? '全部资源' : tab === 'dept' ? (activeDeptName || '按科室') : '⭐ 已收藏资源' }}</h3>
          <small class="muted">{{ filtered.length }} 份</small>
        </div>
        <div v-if="filtered.length">
          <router-link
            v-for="r in filtered"
            :key="r.id"
            :to="`/tools/${r.id}`"
            class="resource"
          >
            <div class="icon-btn" :class="{saved: favIds.includes(r.id)}">
              {{ r.type === 'template' ? '📋' : r.type === 'phrase_library' ? '💬' : '⚡' }}
            </div>
            <div class="resource-title">
              <h3>{{ r.title }}</h3>
              <p>{{ r.subtitle || r.keywords?.join(' · ') || '点击查看详情' }}</p>
            </div>
            <button class="chip quiet status" @click.stop="toggleFav(r.id)">
              {{ favIds.includes(r.id) ? '⭐ 已收藏' : '☆ 收藏' }}
            </button>
            <span class="arrow">→</span>
          </router-link>
        </div>
        <div v-else class="empty">
          <p>{{ tab === 'fav' ? '还没有收藏任何资源，点击卡片右侧的 ⭐ 收藏吧' : '当前没有资源' }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE || 'https://buzhiban-ops-backend-production.up.railway.app'
const route = useRoute()

const q = ref('')
const tab = ref<'all' | 'dept' | 'fav'>('all')
const activeDept = ref<string | null>(null)
const favIds = ref<string[]>([])
const resources = ref<any[]>([])
const departments = ref<any[]>([])

const onSearch = () => {
  const v = q.value.trim()
  if (!v) return
  const el = document.querySelector('.resource-list')
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}

const filtered = computed(() => {
  let list = resources.value
  if (tab.value === 'dept' && activeDept.value) {
    const d = departments.value.find(x => x.slug === activeDept.value)
    list = list.filter(r => r.department_id === d?.id)
  } else if (tab.value === 'fav') {
    list = list.filter(r => favIds.value.includes(r.id))
  }
  const qq = q.value.trim().toLowerCase()
  if (qq) {
    list = list.filter(r =>
      r.title?.toLowerCase().includes(qq) ||
      r.subtitle?.toLowerCase().includes(qq) ||
      r.keywords?.some((k: string) => k.toLowerCase().includes(qq))
    )
  }
  return list
})

const activeDeptName = computed(() => {
  return departments.value.find(d => d.slug === activeDept.value)?.name || null
})

const toggleFav = (id: string) => {
  if (favIds.value.includes(id)) {
    favIds.value = favIds.value.filter(x => x !== id)
  } else {
    favIds.value = [...favIds.value, id]
  }
  localStorage.setItem('buzhiban_favorites', JSON.stringify(favIds.value))
}

onMounted(async () => {
  try {
    favIds.value = JSON.parse(localStorage.getItem('buzhiban_favorites') || '[]')
  } catch {}
  try {
    const [r1, r2] = await Promise.all([
      axios.get(`${API}/api/public/resources`),
      axios.get(`${API}/api/public/departments`),
    ])
    resources.value = r1.data.items || r1.data.data || r1.data || []
    departments.value = r2.data.data || r2.data || []
  } catch {}
  const dept = (route.query.dept as string)
  if (dept) { activeDept.value = dept; tab.value = 'dept' }
  const kw = (route.query.keyword as string)
  if (kw) q.value = kw
})

watch(() => route.query, (v) => {
  const dept = v.dept as string
  if (dept) { activeDept.value = dept; tab.value = 'dept' }
  const kw = v.keyword as string
  if (kw) q.value = kw
})
</script>

<style lang="scss" scoped>
.tools-page { padding: 0; }

.page-title {
  padding: 22px 26px; background: white; border: 1px solid var(--line);
  border-radius: 18px; border-left: 6px solid var(--blue);
  margin-bottom: 20px;
  .eyebrow { color: var(--navy); letter-spacing: 1.5px; font-weight: 700; font-size: 12px; margin-bottom: 7px; display: block; }
  h1 { font-size: 28px; margin-bottom: 4px; }
  p { margin-top: 7px; color: var(--muted); font-size: 14px; }
}

.searchbox {
  display: flex; gap: 12px; align-items: center;
  background: white; border: 1px solid var(--line);
  border-radius: 15px; padding: 8px 10px 8px 17px;
  margin: 0 0 18px; box-shadow: var(--shadow); color: var(--blue);
  input { border: 0; outline: 0; min-width: 0; flex: 1; color: var(--ink); padding: 10px 0; background: transparent; font-size: 15px; }
  input::placeholder { color: #82909b; }
}

.chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 18px; }
.chip {
  background: #e8eef2; color: var(--navy); border: 1px solid transparent;
  border-radius: 999px; font-size: 13px; padding: 8px 13px; min-height: 40px;
  font-weight: 600; cursor: pointer; transition: all 0.15s;
  &.active { background: var(--navy); color: white; }
}
.chip.quiet.status {
  min-height: auto; padding: 4px 9px; font-size: 11px; background: #f9eed7;
  color: #79551a; white-space: nowrap; border: none;
}

.tool-layout { display: grid; grid-template-columns: 248px minmax(0, 1fr); gap: 18px; align-items: start; }

.dept-list {
  background: white; border: 1px solid var(--line);
  border-radius: 16px; padding: 10px;
  display: grid; gap: 4px; max-height: 650px; overflow: auto;
  position: sticky; top: 100px;
  button {
    padding: 10px 12px; text-align: left; border-radius: 8px;
    display: flex; justify-content: space-between; gap: 8px;
    color: #526675; min-height: 42px; transition: background 0.12s;
    small { font-size: 12px; opacity: 0.6; }
    &.active { background: #dceae8; color: var(--navy); font-weight: 700; }
    &:hover:not(.active) { background: #edf3f6; }
  }
}

.resource-list {
  background: white; border: 1px solid var(--line);
  border-radius: 16px; padding: 20px; box-shadow: var(--shadow);
  .list-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
  h3 { font-size: 18px; color: var(--navy); }
}

.resource {
  display: flex; align-items: center; gap: 14px; padding: 15px 0;
  border-top: 1px solid var(--line); color: inherit; text-decoration: none;
  &:first-of-type { border-top: none; }
  &:hover { text-decoration: none; }
  &:hover .arrow { color: var(--navy); transform: translateX(2px); }
  .resource-title { flex: 1; min-width: 0; text-align: left; padding: 0; }
  h3 { font-size: 16px; margin: 0 0 4px; color: var(--navy); }
  p { font-size: 12px; margin-top: 4px; color: var(--muted); line-height: 1.5; }
  .arrow { color: var(--muted); transition: all 0.18s; font-size: 14px; }
}
.icon-btn {
  width: 44px; height: 44px; display: inline-grid; place-items: center;
  background: #edf3f6; border-radius: 11px; flex: none; color: var(--navy);
  border: none; font-size: 20px;
  &.saved { color: #8a601a; background: #faeed3; }
}

.empty {
  background: #f2f6f8; border: 1px dashed #cddae2; border-radius: 14px;
  padding: 38px 20px; text-align: center; margin: 12px 0;
  p { color: var(--muted); font-size: 13px; margin: 8px auto 16px; max-width: 420px; }
}

@media (max-width: 760px) {
  .tool-layout { grid-template-columns: 1fr; }
  .dept-list { display: flex; flex-wrap: wrap; gap: 6px; max-height: 220px; position: static; }
  .dept-list button { background: #f0f4f6; padding: 7px 10px; border-radius: 9px; font-size: 12px; min-height: 38px; }
}
</style>
