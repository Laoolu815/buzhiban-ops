<template>
  <div class="detail-page">
    <div class="container">
      <!-- 面包屑 -->
      <nav class="breadcrumb">
        <router-link to="/">首页</router-link> /
        <router-link to="/tools">找工具</router-link> /
        <span>{{ resource?.title || '加载中…' }}</span>
      </nav>

      <div v-if="resource" class="detail-main">
        <div class="detail-header card">
          <h1>{{ resource.title }}</h1>
          <div class="dh-meta">
            <span v-if="resource.source_organization" class="tag">来源：{{ resource.source_organization }}</span>
            <span v-if="resource.version" class="tag">v{{ resource.version }}</span>
            <span :class="['rev-badge', reviewBadgeClass(resource.review_status)]">
              {{ reviewLabel(resource.review_status) }}
            </span>
          </div>
          <div class="dh-actions">
            <a
              v-if="resource.source_url"
              :href="resource.source_url"
              target="_blank" rel="noopener"
              class="btn-outline"
            >原文外链 ↗</a>
            <button :class="{ active: faved }" @click="toggleFav">{{ faved ? '★ 已收藏' : '☆ 收藏' }}</button>
          </div>
        </div>

        <div class="detail-body">
          <div class="db-left card">
            <div class="db-section" v-if="resource.applicable_scope || resource.subtitle || resource.scene">
              <h3>适用范围</h3>
              <p>{{ resource.subtitle || resource.scene }}</p>
            </div>
            <div class="db-section">
              <h3>资源内容</h3>
              <div class="content-box">
                <pre>{{ resource.content || resource.body || '资源内容加载中…' }}</pre>
              </div>
            </div>
            <section v-if="resource.phrase_entries?.length" class="db-section"><h3>文书表达句库</h3><p>以下为占位式表达，必须按真实记录填写，不得直接粘贴为患者事实。</p><div v-for="q in resource.phrase_entries" :key="q.id" class="phrase-row"><strong>{{ q.system_tag }} · {{ q.title }}</strong><p>{{ q.content }}</p></div></section>
          </div>
          <aside class="db-right">
            <div class="card">
              <h3>关键词</h3>
              <div class="kw-list">
                <span v-for="(k, i) in keywords" :key="i" class="tag">{{ k }}</span>
                <span v-if="!keywords.length" class="muted">暂无</span>
              </div>
            </div>
            <div class="card">
              <h3>版权说明</h3>
              <p class="copyright">{{ resource.copyright || '本资源仅供教学参考框架使用，诊疗以最新指南、所在医院规范及上级医师意见为准。' }}</p>
            </div>
          </aside>
        </div>
      </div>

      <div v-else-if="error" class="card error-box">
        <p>加载失败：{{ error.message }}</p>
        <router-link to="/tools" class="btn-outline">返回列表</router-link>
      </div>
      <div v-else class="card loading">加载中…</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/api/client'

interface Resource {
  id: string; title: string; subtitle?: string; scene?: string;
  source_organization?: string; source_url?: string; version?: string;
  review_status?: string; content?: string; body?: string;
  keywords?: string[] | string; copyright?: string; applicable_scope?: string; phrase_entries?: {id:string;system_tag:string;title:string;content:string}[];
}

const route = useRoute()
const resource = ref<Resource | null>(null)
const error = ref<Error | null>(null)
const faved = ref(false)

const keywords = computed<string[]>(() => {
  const k = resource.value?.keywords
  if (!k) return []
  if (Array.isArray(k)) return k
  if (typeof k === 'string') return k.split(/[,，]/).map(s => s.trim()).filter(Boolean)
  return []
})

function reviewLabel(s?: string) {
  const map: Record<string, string> = {
    pending_source_verification: '待来源核验',
    source_verified: '来源已核验',
    pending_review: '待审核',
    reviewed: '已审核',
    rejected: '已驳回',
  }
  return map[s || ''] || '状态未知'
}
function reviewBadgeClass(s?: string) {
  if (!s) return 'badge-pending'
  if (s === 'reviewed') return 'badge-reviewed'
  if (s === 'rejected') return 'badge-rejected'
  return 'badge-pending'
}

function loadFav() {
  try {
    const raw = localStorage.getItem('user_favorites')
    const set = raw ? new Set<string>(JSON.parse(raw)) : new Set<string>()
    faved.value = set.has(String(route.params.id))
  } catch { /* empty */ }
}
function toggleFav() {
  try {
    const raw = localStorage.getItem('user_favorites')
    const set = raw ? new Set<string>(JSON.parse(raw)) : new Set<string>()
    const id = String(route.params.id)
    if (set.has(id)) { set.delete(id); faved.value = false }
    else { set.add(id); faved.value = true }
    localStorage.setItem('user_favorites', JSON.stringify([...set]))
  } catch { /* empty */ }
}

async function load() {
  try {
    const data: any = await api.get(`/resources/${route.params.id}`)
    resource.value = data
  } catch (e: any) {
    error.value = e
  }
}

onMounted(() => {
  load()
  loadFav()
})
</script>

<style lang="scss" scoped>
.detail-page { padding: 24px 0 64px; }
.breadcrumb { font-size: 13px; color: var(--text-muted); margin-bottom: 20px;
  a { color: var(--medical-blue); }
}

.detail-header { padding: 28px; margin-bottom: 24px; }
.detail-header h1 { margin: 0 0 16px; font-size: 26px; color: var(--midnight-blue); }
.dh-meta { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
.rev-badge { padding: 2px 10px; border-radius: 100px; font-size: 12px; font-weight: 500; }
.badge-pending { background: #fff3cd; color: #856404; }
.badge-reviewed { background: #c3e6cb; color: #0f5132; }
.badge-rejected { background: #f8d7da; color: #721c24; }
.dh-actions { display: flex; gap: 12px; }
.btn-outline {
  display: inline-block; padding: 8px 16px; border: 1px solid var(--medical-blue);
  color: var(--medical-blue); border-radius: var(--radius-sm); text-decoration: none;
  &:hover { background: var(--medical-blue); color: white; text-decoration: none; }
}

.detail-body { display: grid; grid-template-columns: 1fr 280px; gap: 20px; }
.db-left { padding: 24px; }
.db-section + .db-section { margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--border); }
.db-section h3 { margin: 0 0 12px; font-size: 15px; color: var(--midnight-blue); }
.content-box {
  background: var(--warm-paper); padding: 20px; border-radius: var(--radius-sm);
  max-height: 500px; overflow: auto;
  pre { margin: 0; font-family: var(--font-sans); white-space: pre-wrap; word-break: break-word; font-size: 14px; line-height: 1.8; }
}

.db-right { display: flex; flex-direction: column; gap: 16px; }
.db-right .card { padding: 20px; }
.db-right h3 { margin: 0 0 12px; font-size: 14px; color: var(--midnight-blue); }
.kw-list { display: flex; gap: 6px; flex-wrap: wrap; }
.muted { color: var(--text-muted); font-size: 13px; margin: 0; }
.copyright { font-size: 13px; color: var(--text-secondary); margin: 0; line-height: 1.6; }

.error-box, .loading { padding: 40px; text-align: center; }
.phrase-row{padding:14px;border:1px solid var(--border);border-radius:10px;margin:10px 0}.phrase-row p{white-space:pre-wrap;line-height:1.7;margin:8px 0 0;overflow-wrap:anywhere}
@media(max-width:780px){.detail-body{grid-template-columns:minmax(0,1fr)}.dh-actions{flex-wrap:wrap}.db-left{padding:16px}}
</style>
