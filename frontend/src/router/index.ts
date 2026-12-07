import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  // 新首页 = V2.3 视觉设计稿预览
  { path: '/', name: 'home', component: () => import('@/views/public/DesignPreviewPage.vue'), meta: { layout: 'blank' } },
  // 原首页保留为 /home（V2.4 内容完善：认识白小袍 + 新用户指南）
  { path: '/home', name: 'home-old', component: () => import('@/views/public/HomePage.vue'), meta: { layout: 'public' } },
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

export default router
