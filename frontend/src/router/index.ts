import { createRouter, createWebHistory } from 'vue-router'

/** per-route SEO meta（零依赖，afterEach 直接更新 document） */
interface RouteMetaSEO { title: string; desc: string }
const SEO: Record<string, RouteMetaSEO> = {
  home:        { title: '今晚不值班 · 青年医生的成长伙伴', desc: '今晚不值班——临床工具库·医学资源导航·白衣学习中心·科研助手·职业成长·同行社区。让临床工作多一份从容，让白袍生活少一份孤独。' },
  workspace:   { title: '我的工作台 · 今晚不值班 | 收藏 · 清单 · 笔记', desc: '把喜欢的资源、个人任务、清单进度和学习笔记留在这里。数据保存在本机浏览器，不上传服务器。' },
  tools:       { title: '临床工具库 · 今晚不值班 | 模板 · 清单 · 句库', desc: '临床常用空白模板、自查清单、沟通句库与平台已审核资源。按科室分类，支持收藏与本机进度记录。' },
  directory:   { title: '医学资源导航 · 今晚不值班 | 文献 · 指南 · 数据库', desc: 'PubMed、PubMed Central、NCBI、WHO 指南、ClinicalTrials.gov、ChiCTR、EQUATOR、Zotero 等官方入口导航。' },
  learn:       { title: '白衣学习中心 · 今晚不值班 | 从医学生到青年主治', desc: '按身份与学习阶段筛选，从临床快闪、值班生存指南到白衣成长计划，配合学习方法与行动指南。' },
  research:    { title: '科研助手 · 今晚不值班 | 文献阅读 · 选题 · 研究组织', desc: '文献阅读笔记、研究问题整理卡、研究项目启动自查与科研常用官方资源入口。' },
  grow:        { title: '职业成长 · 今晚不值班 | 临床能力 · 规划 · 白袍生活', desc: '职业规划、带教反馈与白袍生活：给临床能力、科研学习与生活各留一个行动。' },
  community:   { title: '同行社区 · 今晚不值班 | 共创主题 · 投稿 · 反馈', desc: '同行经验分享、值班室夜话与共创投稿指南。尊重真实经验、授权与患者隐私。' },
  search:      { title: '搜索结果 · 今晚不值班', desc: '搜索今晚不值班全站资源：模板、清单、文献导航、学习文章与成长内容。' },
  toolbox:     { title: '我的工作台 · 今晚不值班 | 收藏 · 清单 · 笔记', desc: '免登录的本机个人工作台：收藏、清单进度、个人任务与学习笔记。数据存 localStorage，零后端写入。' },
  help:        { title: '帮助中心 · 今晚不值班 | 新用户指南', desc: '今晚不值班新用户指南：如何使用工具库、学习中心、同行社区与个人工作台。常见问题与使用说明。' },
  about:       { title: '关于今晚不值班 · 青年医生的成长伙伴', desc: '今晚不值班是白袍研习社为年轻医生打造的综合成长平台。让临床工作多一份从容，让白袍生活少一份孤独。' },
  login:       { title: '登录 · 今晚不值班', desc: '登录今晚不值班，管理个人账号。' },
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
  { path: '/workspace', name: 'workspace', component: () => import('@/views/public/WorkspacePage.vue'), meta: { layout: 'public' } },
  { path: '/search', name: 'search', component: () => import('@/views/public/SearchPage.vue'), meta: { layout: 'public' } },
  { path: '/tools', name: 'tools', component: () => import('@/views/public/ToolsPage.vue'), meta: { layout: 'public' } },
  { path: '/toolbox', redirect: '/workspace' },
  { path: '/tools/:id', name: 'resource-detail', component: () => import('@/views/public/ResourceDetail.vue'), meta: { layout: 'public' } },
  { path: '/directory', name: 'directory', component: () => import('@/views/public/DirectoryPage.vue'), meta: { layout: 'public' } },
  { path: '/learn', name: 'learn', component: () => import('@/views/public/LearnPage.vue'), meta: { layout: 'public' } },
  { path: '/learn/article/:id', name: 'article-detail', component: () => import('@/views/public/ArticleDetail.vue'), meta: { layout: 'public' } },
  { path: '/research', name: 'research', component: () => import('@/views/public/ResearchPage.vue'), meta: { layout: 'public' } },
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
