import { reactive, ref } from 'vue'

/* V3 个人工作台本地状态：收藏、清单进度、个人任务、学习笔记、社区草稿。
   全部保存在当前浏览器 localStorage，不上传服务器；请勿录入患者信息。 */
const STORAGE_KEY = 'buzhiban_v3_state_v1'

export interface V3Task { id: string; text: string; done: boolean }
export interface V3State {
  favorites: string[]
  checks: Record<string, number[]>
  tasks: V3Task[]
  notes: string
  draft: string
}

const defaults = (): V3State => ({ favorites: [], checks: {}, tasks: [], notes: '', draft: '' })
export const v3State = reactive<V3State>(defaults())

try {
  const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
  if (raw && typeof raw === 'object') {
    if (Array.isArray(raw.favorites)) v3State.favorites = raw.favorites.filter((x: unknown) => typeof x === 'string')
    if (Array.isArray(raw.tasks)) v3State.tasks = raw.tasks.filter((t: any) => t && typeof t.id === 'string' && typeof t.text === 'string').map((t: any) => ({ id: t.id, text: t.text, done: Boolean(t.done) }))
    if (raw.checks && typeof raw.checks === 'object' && !Array.isArray(raw.checks)) {
      for (const [k, v] of Object.entries(raw.checks)) {
        if (Array.isArray(v)) v3State.checks[k] = [...new Set(v.filter((n: unknown) => Number.isInteger(n)) as number[])]
      }
    }
    if (typeof raw.notes === 'string') v3State.notes = raw.notes
    if (typeof raw.draft === 'string') v3State.draft = raw.draft
  }
} catch {}

export const activeDetailId = ref<string | null>(null)
export const toastMsg = ref('')
let toastTimer: ReturnType<typeof setTimeout> | undefined

export function toast(msg: string) {
  toastMsg.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastMsg.value = '' }, 2600)
}

export function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v3State))
  } catch {
    toast('本地存储不可用，当前更改只在本次页面会话中保留')
  }
}

export const isFavorite = (id: string) => v3State.favorites.includes(id)

export function toggleFavorite(id: string): boolean {
  if (v3State.favorites.includes(id)) {
    v3State.favorites = v3State.favorites.filter(x => x !== id)
    toast('已取消收藏')
  } else {
    v3State.favorites = [...v3State.favorites, id]
    toast('已收藏到我的工作台')
  }
  persist()
  return v3State.favorites.includes(id)
}

export function openDetail(id: string) { activeDetailId.value = id }
export function closeDetail() { activeDetailId.value = null }

export function checklistState(id: string): number[] {
  return Array.isArray(v3State.checks[id]) ? v3State.checks[id] : []
}

export function toggleCheck(id: string, index: number, on: boolean) {
  const set = new Set(checklistState(id))
  if (on) set.add(index)
  else set.delete(index)
  v3State.checks[id] = [...set].sort((a, b) => a - b)
  persist()
}

export function resetChecklist(id: string) {
  v3State.checks[id] = []
  persist()
  toast('已重置清单')
}

export function addTask(text: string) {
  const t = text.trim()
  if (!t) return
  v3State.tasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text: t, done: false })
  persist()
  toast('任务已添加')
}

export function removeTask(id: string) {
  v3State.tasks = v3State.tasks.filter(t => t.id !== id)
  persist()
  toast('任务已删除')
}

export function saveNotes(text: string) {
  v3State.notes = text
  persist()
  toast('笔记已保存')
}

export function saveDraft(text: string) {
  v3State.draft = text
  persist()
  toast('草稿已保存到本机')
}

export function exportState() {
  const blob = new Blob([JSON.stringify({ version: 1, ...v3State }, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = '今晚不值班_个人数据.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  toast('已生成个人数据备份')
}

export function clearState() {
  if (!confirm('确定清空本机全部收藏、清单、任务、笔记与草稿吗？此操作不可撤销。')) return
  Object.assign(v3State, defaults())
  persist()
  toast('已清空本地记录')
}
