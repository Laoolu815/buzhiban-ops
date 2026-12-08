<template>
  <div class="community-page">
    <header class="container page-hero">
      <span class="eyebrow">白袍同行社区</span>
      <h1>白袍之间的匿名交流</h1>
      <p>匿名也好，真名也罢，都欢迎来聊聊。投稿、选题与纠错指引。</p>
    </header>
    <div class="container">
      <!-- 投稿入口 -->
      <div class="community-actions card">
        <h3>✍️ 投稿入口</h3>
        <p>有好用的模板？值班时摸出来的捷径？写下来投给运营团队。</p>
        <div class="cta-row">
          <router-link to="/help" class="btn-outline">先看看怎么投</router-link>
          <router-link to="/help" class="btn-primary">查看投稿准备指南 →</router-link>
        </div>
      </div>

      <ServiceGuides center="community" heading="参与同行共创" />
      <!-- 公告 + 话题列表 -->
      <div class="community-body">
        <div class="notice card">
          <h3>📢 社区公告</h3>
          <ul>
            <li>仅展示符合公开条件的话题，处理时间以实际审核安排为准。</li>
            <li>严禁发布药品广告、商业推广及违反医疗伦理的内容。</li>
            <li>如需匿名，请在投稿时注明"匿名发布"。</li>
          </ul>
        </div>

        <div class="topics card">
          <h3>💬 最新话题</h3>

          <div v-if="loading" class="topics-loading">
            <div v-for="i in 4" :key="i" class="sk-row">
              <div class="sk-sk sk-title"></div>
              <div class="sk-sk sk-body"></div>
            </div>
          </div>

          <EmptyState illustration="community"
            v-else-if="posts.length === 0"
            icon="💬"
            title="暂无公开话题"
            subtitle="暂无可展示话题，欢迎先了解共创与交流规则。"
            hint="提交入口以帮助中心实际公布的渠道为准"
            variant="soft"
            centered
          />

          <div v-else class="post-list">
            <div v-for="p in posts" :key="p.id" class="post-item">
              <div class="post-head">
                <span class="post-title">{{ p.title }}</span>
                <span class="post-cat" v-if="typeof p.category === 'object' ? p.category?.name : p.category">{{ typeof p.category === 'object' ? p.category?.name : p.category }}</span>
              </div>
              <p class="post-body">{{ truncate(p.excerpt || p.body, 120) }}</p>
              <div class="post-foot">
                <span class="post-author">
                  @{{ p.author_name || p.user?.username || '白小袍' }}
                </span>
                <span class="post-time">{{ formatDate(p.published_at) }}</span>
              </div>
            </div>
          </div>

          <div v-if="hasMore" class="load-more">
            <button @click="loadMore" class="btn-outline">加载更多</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ServiceGuides from '@/components/ServiceGuides.vue'
import { ref, onMounted } from 'vue'
import api from '@/api/client'
import EmptyState from '@/components/EmptyState.vue'

interface Post {
  id: string
  title: string
  body: string
  excerpt?: string
  category?: { slug?: string; name?: string } | string
  published_at?: string
  author_name?: string
  user?: { username?: string; realName?: string; role?: string }
}

const posts = ref<Post[]>([])
const loading = ref(true)
const page = ref(1)
const hasMore = ref(false)

function truncate(s: string, n: number) {
  if (!s) return ''
  return s.length > n ? s.slice(0, n) + '…' : s
}
function formatDate(s?: string) { return s ? s.slice(0, 10) : '' }

async function loadMore() {
  page.value++
  await fetchPosts()
}

// 同行社区 = 后端 articles 中 category.slug === 'night-duty-talk'（值班室夜话）
// 后端 /public/community endpoint 尚未实现，先以值班话题作为社区讨论池
async function fetchPosts() {
  loading.value = true
  try {
    const data: any = await api.get('/public/articles', { params: { page_size: 36 } })
    const raw = Array.isArray(data) ? data : (data?.items || [])
    // 过滤 + 字段映射
    const allPosts: Post[] = raw
      .filter((a: any) => {
        const c = a.category
        return c && (typeof c === 'object' ? c.slug === 'night-duty-talk' : c === 'night-duty-talk')
      })
      .map((a: any) => ({
        id: a.id,
        title: a.title,
        body: a.body || a.excerpt || '',
        excerpt: a.excerpt || '',
        category: a.category,
        published_at: a.published_at || a.publishedAt,
        author_name: a.author_name,
        user: a.author_name ? { username: a.author_name } : undefined,
      }))
    // 分页（前端分页，后端未支持 category filter）
    const pageSize = 10
    const start = (page.value - 1) * pageSize
    const slice = allPosts.slice(start, start + pageSize)
    if (page.value === 1) posts.value = slice
    else posts.value.push(...slice)
    hasMore.value = start + slice.length < allPosts.length
  } catch { /* 静默 */ }
  loading.value = false
}

onMounted(fetchPosts)
</script>

<style lang="scss" scoped>
.community-page { padding: 48px 0; }
.page-header { text-align: center; margin-bottom: 36px; }
.page-header h1 { margin: 0 0 8px; font-size: 32px; color: var(--navy); letter-spacing: -0.5px; }
.page-header p { margin: 0; color: var(--text-secondary); }

.community-actions {
  padding: 28px; background: linear-gradient(135deg, var(--fog-blue-gray), var(--warm-paper));
  text-align: center; margin-bottom: 24px;
  h3 { margin: 0 0 8px; color: var(--navy); }
  p { margin: 0 0 20px; color: var(--text-secondary); }
}
.cta-row { display: flex; justify-content: center; gap: 12px; }

.btn-outline, .btn-primary {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 10px 24px; border-radius: var(--radius-md);
  text-decoration: none; font-weight: 500; font-size: 14px;
  min-height: 44px;
}
.btn-outline { border: 1px solid var(--navy); color: var(--navy); background: white; }
.btn-outline:hover { background: var(--navy); color: white; text-decoration: none; }
.btn-primary { background: var(--gold); color: var(--navy); }
.btn-primary:hover { filter: brightness(0.97); text-decoration: none; }

.community-body {
  display: grid; grid-template-columns: 1fr 2fr; gap: 20px;
}
.notice, .topics { padding: 24px; }
.notice h3, .topics h3 { margin: 0 0 16px; color: var(--navy); font-size: 18px; }
.notice ul { margin: 0; padding-left: 20px; color: var(--text-secondary); font-size: 14px; }
.notice li + li { margin-top: 8px; }

.post-list { display: flex; flex-direction: column; gap: 12px; }
.post-item {
  padding: 16px 18px;
  border: 1px solid var(--border); border-radius: var(--radius-md);
  transition: all 0.2s;
  &:hover { border-color: var(--medical-blue); box-shadow: var(--shadow-sm); }
}
.post-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.post-title { font-size: 15px; font-weight: 600; color: var(--navy); }
.post-cat {
  font-size: 11px; padding: 2px 8px; border-radius: 4px;
  background: var(--fog-blue-gray); color: var(--navy);
}
.post-body { font-size: 14px; color: var(--text-secondary); margin: 0 0 10px; line-height: 1.6; }
.post-foot {
  font-size: 12px; color: var(--text-muted);
  display: flex; gap: 14px;
}

.topics-loading { display: flex; flex-direction: column; gap: 12px; }
.sk-row { display: flex; flex-direction: column; gap: 8px; padding: 16px 18px; border: 1px solid var(--border); border-radius: var(--radius-md); }
.sk-sk {
  background: linear-gradient(90deg, var(--border) 25%, #f0ece6 37%, var(--border) 63%);
  background-size: 400% 100%; animation: sk-a 1.4s ease infinite;
  border-radius: 4px;
}
.sk-title { height: 16px; width: 40%; }
.sk-body { height: 14px; width: 80%; }
@keyframes sk-a { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }

.load-more { text-align: center; margin-top: 20px; }

@media (max-width: 768px) {
  .community-body { grid-template-columns: 1fr; }
}
</style>
