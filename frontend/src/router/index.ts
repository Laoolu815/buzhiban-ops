import { createRouter, createWebHistory } from 'vue-router'

/** per-route SEO meta（零依赖，afterEach 直接更新 document） */
interface RouteMetaSEO { title: string; desc: string }
const SEO: Record<string, RouteMetaSEO> = {
  home:        { title: '今晚不值班 · 白袍研习社 | 让临床工作多一份从容', desc: '今晚不值班——临床工具库·白衣学习中心·成长陪伴·同行社区。38 份模板、19 个科室、值班速查与白衣学习路径。' },
  tools:       { title: '临床工具库 · 今晚不值班 | 模板 · 速查 · 句库', desc: '38 份临床常用工具模板：病历书写、处置流程、沟通话术、值班清单。按科室分类，支持复制与本机收藏。' },
  toolbox:     { title: '我的工具箱 · 今晚不值班 | 免登录临床助手', desc: '免登录的本机临床工具箱：收藏、阅读进度、空白笔记、原创模板复制。数据存 localStorage，零后端写入。' },
  learn:       { title: '白衣学习中心 · 今晚不值班 | 规培学习路径', desc: '临床快闪·值班生存指南·白衣成长计划 23 篇学习文章。按阶段、按主题筛选，配套 ServiceGuides 行动清单。' },
  grow:        { title: '青年医生成长中心 · 今晚不值班 | 从临床到职业', desc: '白衣成长方向：临床工作能力、医患沟通、科研入门、情绪管理。23 篇实战文章 + ServiceGuides 行动指南。' },
  community:   { title: '白袍同行社区 · 今晚不值班 | 匿名值班话题', desc: '白袍之间的匿名交流：13 篇值班室夜话。关于值夜班、医患沟通、住院医师的真实故事与投稿。' },
  help:        { title: '帮助中心 · 今晚不值班 | 新用户指南', desc: '今晚不值班新用户指南：如何使用工具库、学习中心、同行社区。常见问题与使用说明。' },
  about:       { title: '关于白小袍 · 今晚不值班 | 白袍研习社', desc: '你好，我是白小袍。今晚不值班是白袍研习社为年轻医生打造的综合成长平台。让临床工作多一份从容。' },
  login:       { title: '登录 · 今晚不值班', desc: '登录今晚不值班，同步收藏与进度。' },
  'resource-detail': { title: '工具详情 · 今晚不值班', desc: '临床工具模板详情页面。' },
  'article-detail':  { title: '文章详情 · 今晚不值班', desc: '临床学习文章详情页面。' },
  profile:     { title: '个人中心 · 今晚不值班', desc: '今晚不值班个人中心。' },
}
const DEFAULT_SEO = { title: '今晚不值班 · 白袍研习社', desc: '让临床工作多一份从容。' }
const OG_IMAGE = 'https://buzhiban.cn/og-default.png'
const SITE = 'https://buzhiban.cn'

const routes = [
  // 首页 = V2.4 设计稿复刻版（Hero + 搜索条 + 4 CENTER + 双栏 + 科室 + 文章）
  { path: '/', name: 'home', component: () => import('@/views/public/HomePage.vue'), meta: { layout: 'public' } },
  { path: '/home', redirect: '/' },
  { path: '/design', redirect: '/' },
  { path: '/tools', name: 'tools', component: () => import('@/views/public/ToolsPage.vue'), meta: { layout: 'public' } },
  { path: '/toolbox', name: 'toolbox', component: () => import('@/views/public/ToolboxPage.vue'), meta: { layout: 'public' } },
  { path: '/tools/:id', name: 'resource-detail', component: () => import('@/views/public/ResourceDetail.vue'), meta: { layout: 'public' } },
  { path: '/learn', name: 'learn', component: () => import('@/views/public/LearnPage.vue'), meta: { layout: 'public' } },
  { path: '/learn/article/:id', name: 'article-detail', component: () => import('@/views/public/ArticleDetail.vue'), meta: { layout: 'public' } },
  { path: '/grow', name: 'grow', component: () => import('@/views/public/GrowPage.vue'), meta: { layout: 'public' } },
  { path: '/community', name: 'community', component: () => import('@/views/public/CommunityPage.vue'), meta: { layout: 'public' } },
  { path: '/help', name: 'help', component: () => import('@/views/public/HelpPage.vue'), meta: { layout: 'public' } },
  { path: '/about', name: 'about', component: () => import('@/views/public/AboutPage.vue'), meta: { layout: 'public' } },
  { path: '/login', name: 'login', component: () => import('@/views/public/LoginPage.vue'), meta: { layout: 'blank' } },
  // 个人中心（登录后）
  { path: '/me', name: 'profile', component: () => import('@/views/public/ProfilePage.vue'), meta: { layout: 'public', requiresAuth: true } },
  // 运营管理后台
  { path: '/admin', name: 'admin-dashboard', component: () => import('@/views/admin/DashboardPage.vue'), meta: { layout: 'admin', requiresRole: ['admin', 'ops'] } },
  { path: '/admin/articles', name: 'admin-articles', component: () => import('@/views/admin/ArticlesPage.vue'), meta: { layout: 'admin', requiresRole: ['admin', 'editor', 'reviewer'] } },
  { path: '/admin/resources', name: 'admin-resources', component: () => import('@/views/admin/ResourcesPage.vue'), meta: { layout: 'admin', requiresRole: ['admin', 'reviewer'] } },
  { path: '/admin/audit', name: 'admin-audit', component: () => import('@/views/admin/AuditPage.vue'), meta: { layout: 'admin', requiresRole: ['admin', 'reviewer'] } },
  { path: '/admin/schedule', name: 'admin-schedule', component: () => import('@/views/admin/SchedulePage.vue'), meta: { layout: 'admin', requiresRole: ['admin', 'ops'] } },
  { path: '/admin/feedback', name: 'admin-feedback', component: () => import('@/views/admin/FeedbackPage.vue'), meta: { layout: 'admin', requiresRole: ['admin', 'ops'] } },
  { path: '/admin/community', name: 'admin-community', component: () => import('@/views/admin/CommunityAdminPage.vue'), meta: { layout: 'admin', requiresRole: ['admin', 'ops', 'reviewer'] } },
  { path: '/admin/projects', name: 'admin-projects', component: () => import('@/views/admin/ProjectsPage.vue'), meta: { layout: 'admin', requiresRole: ['admin', 'ops'] } },

  // 404 catch-all
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/public/NotFoundPage.vue'), meta: { layout: 'blank' } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() { return { top: 0 } },
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('buzhiban_token')
  const userJson = localStorage.getItem('buzhiban_user')
  const user = userJson ? JSON.parse(userJson) : null

  if (to.meta.requiresAuth && !token) return next({ name: 'login', query: { redirect: to.fullPath } })
  if (to.meta.requiresRole) {
    if (!token) return next({ name: 'login', query: { redirect: to.fullPath } })
    const role = user?.role
    const hierarchy = ['user', 'editor', 'reviewer', 'final_reviewer', 'ops', 'admin']
    const requiredRoles = (to.meta.requiresRole as string[]) || []
    const minimumLevel = Math.min(...requiredRoles.map((r: string) => hierarchy.indexOf(r)))
    const ok = hierarchy.indexOf(role) >= minimumLevel
    if (!ok) return next({ name: 'home' })
  }
  next()
})

/** 动态更新 <title> / meta description / og:* — 零依赖 SPA SEO */
function setMeta(tagSelector: string, attr: 'content' | 'href', value: string) {
  let el = document.head.querySelector<HTMLElement>(tagSelector)
  if (!el) {
    el = document.createElement(tagSelector.startsWith('link') ? 'link' : 'meta')
    if (tagSelector.startsWith('link')) {
      el.setAttribute('rel', 'canonical')
    }
    document.head.appendChild(el)
  }
  if (el) el.setAttribute(attr, value)
}
router.afterEach((to) => {
  const seo = SEO[to.name as string] || DEFAULT_SEO
  document.title = seo.title
  const url = SITE + (to.path || '/')
  setMeta('meta[name="description"]', 'content', seo.desc)
  setMeta('meta[property="og:title"]', 'content', seo.title)
  setMeta('meta[property="og:description"]', 'content', seo.desc)
  setMeta('meta[property="og:url"]', 'content', url)
  setMeta('meta[name="twitter:title"]', 'content', seo.title)
  setMeta('meta[name="twitter:description"]', 'content', seo.desc)
  setMeta('link[rel="canonical"]', 'href', url)
})

export default router
