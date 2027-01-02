<template>
  <div class="article-page v3-detail">
    <div class="detail-wrap">
      <!-- Loading -->
      <div v-if="loading" class="loading">
        <div class="sk-line" style="width:60%;height:28px;margin-bottom:16px"></div>
        <div class="sk-line" style="width:40%"></div>
        <div class="sk-line" style="width:90%;margin-top:24px"></div>
        <div class="sk-line" style="width:85%"></div>
        <div class="sk-line" style="width:70%"></div>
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
            <span>📅 {{ formatDate(article.published_at) }}</span>
            <span v-if="article.version">v{{ article.version }}</span>
          </div>
        </header>

        <div class="article-body" v-html="renderedBody"></div>
        <section v-if="article.related_resources?.length" class="card" style="padding:18px;margin:20px 0"><h3>关联的已审核资源</h3><p v-for="item in article.related_resources" :key="item.id"><router-link :to="`/tools/${item.id}`">{{ item.title }} →</router-link></p></section>

        <ReadingTools :article="article" :key="article.id" />
        <footer class="article-footer">
          <div v-if="article.source_note" class="foot-block">
            <strong>📎 来源说明</strong>
            <p>{{ article.source_note }}</p>
            <a v-if="sourceHref" :href="sourceHref" target="_blank" rel="noopener noreferrer">前往原始资料入口 ↗</a>
          </div>
          <div v-if="article.keywords?.length" class="foot-block">
            <strong>🏷️ 关键词</strong>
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
        <h2>📖 你可能还想看</h2>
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
  const map: Record<string, string> = { '工具': '#377DA8', '沟通': '#5C9A96', '成长': '#9C89B8', '情绪': '#D68D85', '科研': '#FFC857' }
  return map[extractPrefix(t)] || '#377DA8'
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
.breadcrumb {
  font-size: 13px; color: var(--text-muted); margin-bottom: 20px;
  a { color: var(--medical-blue); text-decoration: none; }
  a:hover { text-decoration: underline; }
  span { margin: 0 8px; }
  .current { color: var(--text-secondary); }
}

.article { max-width: 760px; margin: 0 auto; }
.article-header { margin-bottom: 40px; }
.article-tag-row { display: flex; gap: 8px; margin-bottom: 16px; }
.article-tag {
  display: inline-block; font-size: 11px; color: white;
  padding: 3px 12px; border-radius: 100px; font-weight: 500;
}
.article-category {
  display: inline-block; font-size: 11px; color: var(--navy);
  padding: 3px 12px; border-radius: 100px; background: var(--fog-blue-gray);
}
.article-header h1 {
  font-size: 32px; line-height: 1.35; color: var(--navy);
  letter-spacing: -0.8px; margin: 0 0 14px;
}
.article-excerpt {
  font-size: 15px; color: var(--text-secondary);
  line-height: 1.7; padding: 16px 20px;
  background: var(--warm-paper); border-radius: var(--radius-md);
  border-left: 3px solid var(--gold);
  margin: 0 0 16px;
}
.article-meta {
  font-size: 13px; color: var(--text-muted);
  display: flex; gap: 16px;
}

.article-body {
  font-size: 16px; line-height: 1.85; color: var(--ink);

  h1, h2, h3 {
    color: var(--navy); margin: 28px 0 12px; line-height: 1.4;
  }
  h1 { font-size: 26px; }
  h2 { font-size: 22px; border-bottom: 1px solid var(--border); padding-bottom: 8px; }
  h3 { font-size: 18px; }
  p { margin: 0 0 18px; }
  li { margin-bottom: 6px; padding-left: 6px; }
  code {
    background: var(--warm-paper); color: var(--navy);
    padding: 2px 6px; border-radius: 4px; font-size: 14px;
  }
  strong { color: var(--navy); }
  .article-empty { color: var(--text-muted); font-style: italic; }
}

.article-footer {
  margin-top: 56px; padding-top: 24px;
  border-top: 1px solid var(--border);
}
.foot-block { margin-bottom: 20px; }
.foot-block strong {
  display: block; font-size: 13px; color: var(--navy);
  margin-bottom: 8px;
}
.foot-block p { font-size: 13px; color: var(--text-secondary); margin: 0; }
.kw-row { display: flex; flex-wrap: wrap; gap: 6px; }
.kw-chip {
  font-size: 12px; padding: 3px 10px;
  background: #edf3f6; color: var(--navy);
  border-radius: 100px;
}
.nav-articles { margin-top: 28px; }
.back-link {
  display: inline-block; font-size: 13px;
  color: var(--medical-blue); text-decoration: none;
  &:hover { text-decoration: underline; }
}

.related { max-width: 900px; margin: 64px auto 0; }
.related h2 {
  font-size: 20px; color: var(--navy);
  margin: 0 0 20px; letter-spacing: -0.3px;
}
.related-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px;
}
.rel-card {
  padding: 16px; text-decoration: none; color: inherit;
  transition: all 0.2s;
  &:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); text-decoration: none; }
  .rel-tag { font-size: 11px; color: white; padding: 2px 8px; border-radius: 4px; display: inline-block; margin-bottom: 8px; }
  h3 { margin: 0; font-size: 13px; color: var(--navy); line-height: 1.4; }
}

/* skeleton */
.loading { max-width: 760px; margin: 0 auto; }
.sk-line {
  background: linear-gradient(90deg, var(--border) 25%, #f0ece6 37%, var(--border) 63%);
  background-size: 400% 100%; animation: sk-a 1.4s ease infinite;
  border-radius: 4px;
}
@keyframes sk-a {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}
</style>
