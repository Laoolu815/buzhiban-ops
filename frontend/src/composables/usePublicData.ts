import { ref } from 'vue'
import api from '@/api/client'

export interface ApiResource {
  id: string
  type?: string
  title: string
  subtitle?: string | null
  department_id?: string | null
  source_url?: string | null
  source_organization?: string | null
  version?: string
  applicable_scope?: string | null
  keywords?: string[] | string
  review_status?: string
  is_featured?: boolean
}
export interface ApiDepartment {
  id: string
  name: string
  slug: string
  description?: string
  template_count?: number
}
export interface ApiArticle {
  id: string
  title: string
  excerpt?: string
  summary?: string
  category?: { id?: string; name: string; slug: string }
  published_at?: string | null
  version?: number
}

export const resources = ref<ApiResource[]>([])
export const departments = ref<ApiDepartment[]>([])
export const articles = ref<ApiArticle[]>([])
export const publicDataLoaded = ref(false)
export const publicDataLoading = ref(false)
export const publicDataError = ref('')

let pending: Promise<void> | null = null

export function ensurePublicData(force = false): Promise<void> {
  if (publicDataLoaded.value && !force) return Promise.resolve()
  if (pending && !force) return pending
  publicDataError.value = ''
  publicDataLoading.value = true
  pending = Promise.all([
    api.get('/public/resources', { params: { page_size: 200 } }).then((res: any) => {
      resources.value = res.items || res.data || res || []
    }),
    api.get('/public/departments').then((res: any) => {
      departments.value = res.data || res || []
    }),
    api.get('/public/articles', { params: { page_size: 100 } }).then((res: any) => {
      articles.value = res.items || res.data || res || []
    }),
  ]).then(() => {
    publicDataLoaded.value = true
  }).catch((e: any) => {
    publicDataError.value = e?.message || '内容暂时无法加载'
  }).finally(() => {
    publicDataLoading.value = false
  })
  return pending
}

export const RES_TYPE_LABEL: Record<string, string> = {
  template: '模板',
  quick_reference: '速查',
  phrase_library: '句库',
}

export const ARTICLE_GROUP: Record<string, string> = {
  'clinical-flash': '临床快闪',
  'survival-guide': '值班生存指南',
  'white-growth': '白衣成长计划',
  'night-duty-talk': '值班室夜话',
}

export function resourceKeywords(r: ApiResource): string[] {
  if (!r.keywords) return []
  if (Array.isArray(r.keywords)) return r.keywords
  return r.keywords.split(/[,，]/).map(s => s.trim()).filter(Boolean)
}

export const articleCategoryName = (a: ApiArticle) => a.category?.name || ARTICLE_GROUP[a.category?.slug || ''] || '学习文章'
