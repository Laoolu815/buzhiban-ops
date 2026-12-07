<template>
  <div class="articles">
    <header class="page-header">
      <h1>📝 内容管理</h1>
      <p class="subtitle">文章草稿、审核与发布</p>
    </header>

    <div v-if="error" class="error-banner">{{ error }}</div>

    <!-- 工具栏 -->
    <div class="toolbar card">
      <div class="filters">
        <button
          v-for="s in statusOptions" :key="s.value"
          :class="['filter-btn', { active: currentFilter === s.value }]"
          @click="currentFilter = s.value; loadList()"
        >{{ s.label }}</button>
      </div>
      <button class="btn-primary" @click="showCreateForm = !showCreateForm">
        {{ showCreateForm ? '取消' : '+ 新建草稿' }}
      </button>
    </div>

    <!-- 新建草稿表单 -->
    <div v-if="showCreateForm" class="card create-form">
      <h3>创建新草稿</h3>
      <div class="form-row">
        <label>标题 *</label>
        <input v-model="newArticle.title" placeholder="请输入文章标题" />
      </div>
      <div class="form-row">
        <label>栏目分类</label>
        <select v-model.number="newArticle.category_id">
          <option :value="0">未分类</option>
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>
      <button class="btn-primary" :disabled="!newArticle.title.trim() || creating" @click="createDraft">
        {{ creating ? '创建中...' : '创建草稿' }}
      </button>
    </div>

    <!-- 列表 -->
    <div v-if="loading && articles.length === 0" class="loading">加载中...</div>
    <div v-else-if="articles.length === 0" class="empty card">暂无文章</div>
    <div v-else class="article-list">
      <div v-for="a in articles" :key="a.id" class="card article-card">
        <div class="article-top">
          <h3 class="article-title">{{ a.title || '(无标题)' }}</h3>
          <span :class="['badge', statusBadgeClass(a.status)]">{{ statusLabel(a.status) }}</span>
        </div>
        <div class="article-meta">
          <span v-if="a.category_name" class="tag">📂 {{ a.category_name }}</span>
          <span v-if="a.publish_platform" class="tag">🌐 {{ a.publish_platform }}</span>
          <span v-if="a.updated_at" class="meta-time">更新于 {{ formatTime(a.updated_at) }}</span>
        </div>
        <details class="article-review"><summary>正文、来源及版权</summary><p>来源：{{a.sourceNote || "未登记"}}</p><p>版权：{{a.copyrightInfo || "未登记"}}</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere">{{a.body || "暂无正文"}}</pre></details>
        <div class="article-actions">
          <button
            v-if="a.status === 'draft'"
            class="btn-outline btn-sm"
            :disabled="submitting === a.id"
            @click="submitArticle(a.id)"
          >{{ submitting === a.id ? '提交中...' : '提交审核' }}</button>
          <button
            v-if="a.status === 'pending_review' || a.status === 'reviewing'"
            class="btn-ghost btn-sm"
            disabled
          >等待审核</button>
          <template v-if="a.status === 'pending_review' || a.status === 'reviewing'"><button class="btn-primary btn-sm" @click="reviewArticle(a.id,'approve')" :disabled="publishing===a.id">专业审核通过</button><button class="btn-outline btn-sm" @click="reviewArticle(a.id,'return_edit')" :disabled="publishing===a.id">退回修改</button><button class="btn-outline btn-sm" @click="reviewArticle(a.id,'reject')" :disabled="publishing===a.id">驳回</button></template>
          <button
            v-if="a.status === 'published'"
            class="btn-ghost btn-sm"
            disabled
          >已发布</button>
          <button
            v-if="a.status === 'edit_pending' && a.reviewStatus === 'reviewed'"
            class="btn-primary btn-sm"
            :disabled="publishing === a.id"
            @click="publishArticle(a.id)"
          >{{ publishing === a.id ? '发布中...' : '发布' }}</button>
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
import { ref, onMounted, reactive, computed } from 'vue'
import api from '@/api/client'

interface Article {
  id: string | number
  title: string
  status: string
  reviewStatus?: string
  body?: string
  sourceNote?: string
  copyrightInfo?: string
  category_id?: number
  category_name?: string
  publish_platform?: string
  updated_at?: string
}

const statusOptions = [
  { label: '全部', value: '' },
  { label: '草稿', value: 'draft' },
  { label: '待审核', value: 'pending_review' },
  { label: '审核中', value: 'reviewing' },
  { label: '待终审确认', value: 'edit_pending' },
  { label: '已发布', value: 'published' },
]

const articles = ref<Article[]>([])
const categories = ref<{ id: number; name: string }[]>([])
const currentFilter = ref('')
const page = ref(1)
const total = ref(0)
const loading = ref(false)
const error = ref('')
const showCreateForm = ref(false)
const creating = ref(false)
const submitting = ref<number | string | null>(null)
const publishing = ref<number | string | null>(null)

const newArticle = reactive({ title: '', category_id: 0 })

const hasMore = computed(() => articles.value.length < total.value)

function statusLabel(s?: string) {
  const map: Record<string, string> = {
    draft: '草稿', pending_review: '待审核', reviewing: '审核中', edit_pending: '待终审确认',
    published: '已发布', deprecated: '已弃用', rejected: '已驳回',
  }
  return map[s || ''] || s || '—'
}
function statusBadgeClass(s?: string) {
  const map: Record<string, string> = {
    draft: 'badge-draft', pending_review: 'badge-pending', reviewing: 'badge-pending',
    published: 'badge-published', deprecated: 'badge-rejected', rejected: 'badge-rejected',
  }
  return map[s || ''] || 'badge-draft'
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
    const params: any = { page: page.value, page_size: 20 }
    if (currentFilter.value) params.status = currentFilter.value
    const data = await api.get('/admin/articles', { params }) as any
    const items = Array.isArray(data) ? data : data?.items || []
    articles.value = items
    total.value = data?.total ?? items.length
  } catch (e: any) {
    error.value = e.message || '加载文章列表失败'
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
    if (currentFilter.value) params.status = currentFilter.value
    const data = await api.get('/admin/articles', { params }) as any
    const items = Array.isArray(data) ? data : data?.items || []
    articles.value.push(...items)
    total.value = data?.total ?? items.length
  } catch (e: any) {
    error.value = e.message || '加载更多失败'
  } finally {
    loading.value = false
  }
}

async function createDraft() {
  if (!newArticle.title.trim()) return
  creating.value = true
  error.value = ''
  try {
    await api.post('/admin/articles', {
      title: newArticle.title.trim(),
      category_id: newArticle.category_id || undefined,
    })
    newArticle.title = ''
    newArticle.category_id = 0
    showCreateForm.value = false
    await loadList()
  } catch (e: any) {
    error.value = e.message || '创建草稿失败'
  } finally {
    creating.value = false
  }
}

async function submitArticle(id: string | number) {
  const note=window.prompt('请填写编辑初审说明（正文、来源及授权待核验事项）')?.trim()
  if(!note)return
  submitting.value = id
  error.value = ''
  try {
    await api.post(`/admin/articles/${id}/submit`, {note})
    await loadList()
  } catch (e: any) {
    error.value = e.message || '提交审核失败'
  } finally {
    submitting.value = null
  }
}

async function publishArticle(id: string | number) {
  const note=window.prompt('请填写实际终审及公开发布确认依据')?.trim()
  if(!note)return
  publishing.value = id
  error.value = ''
  try {
    await api.post(`/admin/articles/${id}/publish`, {note})
    await loadList()
  } catch (e: any) {
    error.value = e.message || '发布失败'
  } finally {
    publishing.value = null
  }
}

async function reviewArticle(id:string|number,action:'approve'|'return_edit'|'reject'){
 const note=window.prompt('请填写实际专业审核意见：原文、现行适用性、版权及相关资源核验')?.trim()
 if(!note)return
 publishing.value=id;error.value=''
 try{await api.post(`/admin/articles/${id}/review`,{action,note});await loadList()}catch(e:any){error.value=e.message||'审核失败'}finally{publishing.value=null}
}
onMounted(() => { loadList() })
</script>

<style lang="scss" scoped>
.articles { max-width: 1200px; }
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
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
}
.filters { display: flex; gap: 8px; flex-wrap: wrap; }
.filter-btn {
  background: transparent; color: var(--text-secondary);
  border: 1px solid var(--border); padding: 6px 14px; font-size: 13px;
  &.active {
    background: var(--medical-blue); color: white; border-color: var(--medical-blue);
  }
}
.btn-primary {
  background: var(--medical-blue); color: white;
  &:hover:not(:disabled) { background: var(--midnight-blue); }
}
.btn-sm { padding: 6px 12px; font-size: 13px; }
.create-form {
  padding: 24px; margin-bottom: 20px;
  h3 { margin: 0 0 16px; font-size: 16px; color: var(--midnight-blue); }
}
.form-row { margin-bottom: 14px;
  label { display: block; font-size: 13px; color: var(--text-secondary); margin-bottom: 6px; }
  input, select { width: 100%; max-width: 480px; }
}
.loading, .empty { text-align: center; padding: 40px; color: var(--text-muted); }
.empty.card { padding: 40px; }
.article-list { display: grid; gap: 16px; }
.article-card {
  padding: 20px;
  .article-top {
    display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 10px;
  }
  .article-title {
    margin: 0; font-size: 17px; font-weight: 600; color: var(--midnight-blue); flex: 1;
  }
  .article-meta {
    display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 14px;
    .meta-time { font-size: 12px; color: var(--text-muted); margin-left: auto; }
  }
  .article-actions { display: flex; gap: 8px; }
}
.load-more { text-align: center; margin-top: 20px; }
</style>
