<template>
  <div class="article-page v3-detail">
    <div class="detail-wrap">
      <!-- Loading -->
      <div v-if="loading" class="loading" aria-hidden="true">
        <div class="sk sk-title" style="width:58%;height:30px;margin-bottom:14px"></div>
        <div class="sk sk-line" style="width:34%;margin-bottom:28px"></div>
        <div class="sk sk-line" style="margin-bottom:11px"></div>
        <div class="sk sk-line" style="margin-bottom:11px"></div>
        <div class="sk sk-line" style="width:88%;margin-bottom:11px"></div>
        <div class="sk sk-line" style="width:62%"></div>
      </div>

      <!-- 404 -->
      <EmptyState
        v-else-if="!article"
        icon="📄"
        title="文章不存在"
        subtitle="可能已被删除或尚未发布"
        action-text="返回白衣学习"
        action-href="/learn"
        variant="soft"
      />

      <!-- 文章正文 -->
      <article v-else class="article">
        <nav class="breadcrumb">
          <router-link to="/learn">白衣学习</router-link>
          <span>/</span>
          <span class="current">{{ extractPrefix(article.title) }}</span>
        </nav>

        <header class="article-header">
          <div class="article-tag-row">
            <span class="article-tag" :style="{ background: tagColor(article.title) }">
              {{ extractPrefix(article.title) }}
            </span>
            <span v-if="article.category" class="article-category">{{ article.category.name }}</span>
          </div>
          <h1>{{ stripPrefix(article.title) }}</h1>
          <p v-if="article.excerpt" class="article-excerpt">{{ article.excerpt }}</p>
          <div class="article-meta">
            <span v-if="formatDate(article.published_at)">发布于 {{ formatDate(article.published_at) }}</span>
            <span v-if="article.version">v{{ article.version }}</span>
          </div>
        </header>

        <div class="article-body" v-html="renderedBody"></div>
        <section v-if="article.related_resources?.length" class="card related-res">
          <h3>关联的已审核资源</h3>
          <p v-for="item in article.related_resources" :key="item.id">
            <router-link :to="`/tools/${item.id}`">{{ item.title }} →</router-link>
          </p>
        </section>

        <ReadingTools :article="article" :key="article.id" />
        <footer class="article-footer">
          <div v-if="article.source_note" class="foot-block">
            <strong>来源说明</strong>
            <p>{{ article.source_note }}</p>
            <a v-if="sourceHref" :href="sourceHref" target="_blank" rel="noopener noreferrer">前往原始资料入口 ↗</a>
          </div>
          <div v-if="article.keywords?.length" class="foot-block">
            <strong>关键词</strong>
            <div class="kw-row">
              <span v-for="k in article.keywords" :key="k" class="kw-chip">{{ k }}</span>
            </div>
          </div>
          <div class="nav-articles">
            <router-link to="/learn" class="back-link">← 回到白衣学习</router-link>
          </div>
        </footer>
      </article>

      <!-- 相关推荐 -->
      <section v-if="related.length" class="related">
        <h2>你可能还想看</h2>
        <div class="related-grid">
          <router-link
            v-for="a in related" :key="a.id"
            :to="`/learn/article/${a.id}`"
            class="rel-card card"
          >
            <span class="rel-tag" :style="{ background: tagColor(a.title) }">{{ extractPrefix(a.title) }}</span>
            <h3>{{ stripPrefix(a.title) }}</h3>
          </router-link>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import ReadingTools from '@/components/ReadingTools.vue'
import { useRoute } from 'vue-router'
import api from '@/api/client'
import EmptyState from '@/components/EmptyState.vue'

interface Article {
  id: string
  title: string
  excerpt?: string
  body?: string
  slug?: string
  version?: number
  published_at?: string
  source_note?: string
  sourceNote?: string
  related_resources?: {id:string;title:string;type:string}[]
  keywords?: string[]
  summary?: string
  category?: { id: string; name: string; slug: string }
}

const route = useRoute()
const article = ref<Article | null>(null)
const allArticles = ref<Article[]>([])
const loading = ref(true)

function extractPrefix(t: string) { const m = t.match(/^\[(.+?)\]/); return m ? m[1] : '' }
function stripPrefix(t: string) { return t.replace(/^\[.+?\]\s*/, '') }
function tagColor(t: string) {
  const map: Record<string, string> = { '工具': '#e3eef5', '沟通': '#e2f0ec', '成长': '#ece8f5', '情绪': '#f6e9e6', '科研': '#f8eeda' }
  return map[extractPrefix(t)] || '#e3eef5'
}
function formatDate(s?: string) { return s ? s.slice(0, 10) : '' }

const sourceHref = computed(() => { const match = article.value?.source_note?.match(/https:\/\/[^\s｜；<>"']+/); return match?.[0] || '' })
const renderedBody = computed(() => {
  const body = article.value?.body || ''
  // 简单换行处理：空行分段，支持 **加粗** 和 # 标题
  if (!body) return '<p class="article-empty">（正文撰写中，先看看推荐阅读）</p>'
  let html = body.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li>$2</li>')
  html = html.split(/\n{2,}/).map(p => {
    if (p.startsWith('<h') || p.startsWith('<ul') || p.startsWith('<ol') || p.startsWith('<li')) return p
    return `<p>${p.replace(/\n/g, '<br/>')}</p>`
  }).join('')
  return html
})

const related = computed(() => {
  if (!article.value) return []
  const curPrefix = extractPrefix(article.value.title)
  return allArticles.value
    .filter(a => a.id !== article.value!.id)
    .filter(a => extractPrefix(a.title) === curPrefix)
    .slice(0, 4)
})

let loadToken=0
watch(()=>route.params.id,async()=>{
 const token=++loadToken;const id=String(route.params.id);loading.value=true;article.value=null;allArticles.value=[];
 try{const a:any=await api.get('/public/articles/'+id);if(token!==loadToken)return;article.value=a?.id===id?a:null}catch{if(token===loadToken)article.value=null}
 if(token!==loadToken)return
 try{const data:any=await api.get('/public/articles',{params:{page_size:36}});if(token===loadToken)allArticles.value=Array.isArray(data)?data:(data?.items||[])}catch{/* related list optional */}
 if(token===loadToken)loading.value=false
},{immediate:true})
</script>

<style lang="scss" scoped>
.article-page { padding: 0 0 24px; }
.detail-wrap { min-width: 0; }

.breadcrumb {
  display: flex; align-items: center; gap: 7px; flex-wrap: wrap;
  max-width: 760px; margin: 0 auto 22px; font-size: 12px; color: #61717a;
  a { color: #386c69; font-weight: 600; text-decoration: none; }
  a:hover { text-decoration: underline; }
  .current { color: #465a61; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 62%; }
}

.article { max-width: 760px; margin: 0 auto; }
.article-header { margin-bottom: 32px; padding-bottom: 24px; border-bottom: 1px solid #e4e9e5; }
.article-tag-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
.article-tag, .article-category, .rel-tag {
  display: inline-block; font-size: 12px; font-weight: 650; line-height: 1.5;
  padding: 4px 10px; border-radius: 6px;
}
.article-tag, .rel-tag { color: #2f5163; }
.article-category { background: #eef2ed; color: #48625d; }
.article-header h1 {
  font-size: clamp(25px, 2.6vw, 32px); line-height: 1.35; color: #142d41;
  letter-spacing: -0.6px; margin: 0 0 14px; font-weight: 800;
}
.article-excerpt {
  font-size: 14px; color: #4f6168; line-height: 1.85; padding: 16px 20px;
  background: #f4f6f2; border-radius: 12px; border-left: 3px solid #c49a58;
  margin: 0 0 16px;
}
.article-meta {
  font-size: 12px; color: #61717a; display: flex; gap: 16px;
  font-variant-numeric: tabular-nums;
}

.article-body {
  font-size: 15px; line-height: 1.88; color: #2c4048; overflow-wrap: anywhere;

  :deep(h1), :deep(h2), :deep(h3) {
    color: #142d41; line-height: 1.45; font-weight: 750; scroll-margin-top: 96px;
  }
  :deep(h1) { font-size: 23px; margin: 34px 0 14px; letter-spacing: -0.4px; }
  :deep(h2) {
    font-size: 20px; margin: 32px 0 12px; padding-bottom: 9px;
    border-bottom: 1px solid #e4e9e5; letter-spacing: -0.3px;
  }
  :deep(h3) { font-size: 16px; margin: 24px 0 10px; }
  :deep(p) { margin: 0 0 1.05em; }
  :deep(ul), :deep(ol) { margin: 0 0 1.05em; padding-left: 1.35em; }
  :deep(li) { margin-bottom: 6px; padding-left: 3px; }
  :deep(li::marker) { color: #8a744c; }
  :deep(strong) { color: #142d41; font-weight: 700; }
  :deep(code) {
    background: #f1f4f0; color: #1f4a4a; padding: 2px 6px; border-radius: 5px;
    font-size: 13px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
  :deep(.article-empty) { color: #61717a; font-style: normal; }
}

.related-res { padding: 18px 20px; margin: 22px 0; border-radius: 13px; }
.related-res h3 { margin: 0 0 8px; font-size: 14px; color: #142d41; }
.related-res p { margin: 0; font-size: 13px; line-height: 1.7; }
.related-res a { color: #386c69; font-weight: 600; }
.related-res a:hover { text-decoration: underline; }

.article-footer { margin-top: 44px; padding-top: 22px; border-top: 1px solid #e0e5e3; }
.foot-block { margin-bottom: 18px; }
.foot-block strong {
  display: block; font-size: 12px; letter-spacing: 0.6px;
  color: #142d41; margin-bottom: 7px; font-weight: 750;
}
.foot-block p { font-size: 13px; color: #5a6c73; margin: 0 0 6px; line-height: 1.75; }
.foot-block a { font-size: 13px; color: #386c69; font-weight: 600; }
.foot-block a:hover { text-decoration: underline; }
.kw-row { display: flex; flex-wrap: wrap; gap: 6px; }
.kw-chip {
  font-size: 12px; padding: 4px 10px;
  background: #eef4ee; color: #386c69; border-radius: 6px;
}
.nav-articles { margin-top: 24px; }
.back-link {
  display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 8px 0;
  font-size: 13px; font-weight: 600; color: #386c69; text-decoration: none;
  &:hover { color: #142d41; }
}

.related {
  max-width: 944px; margin: 54px auto 0; padding-top: 26px;
  border-top: 1px solid #e4e9e5;
}
.related h2 {
  font-size: 18px; color: #142d41; margin: 0 0 16px;
  letter-spacing: -0.2px; font-weight: 750;
}
.related-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 12px; }
.rel-card {
  display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
  padding: 16px; border-radius: 13px; text-decoration: none; color: inherit;
  transition: border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
  &:hover { border-color: #b6c8c5; transform: translateY(-2px); box-shadow: 0 10px 24px #18394d12; }
  .rel-tag { margin: 0; font-size: 11px; padding: 3px 8px; }
  h3 { margin: 0; font-size: 13px; color: #142d41; line-height: 1.5; font-weight: 650; }
}

.loading { max-width: 760px; margin: 0 auto; padding: 6px 0; }
</style>
