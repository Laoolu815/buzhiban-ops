<template>
  <div class="detail-page v3-detail">
    <div class="detail-wrap">
      <!-- 面包屑 -->
      <nav class="breadcrumb">
        <router-link to="/">首页</router-link> /
        <router-link to="/tools">临床工具库</router-link> /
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
            <p v-if="favoriteMessage" role="status">{{favoriteMessage}}</p>
          </div>
        </div>

        <div class="detail-body">
          <div class="db-left card">
            <div class="db-section" v-if="resource.applicable_scope || resource.subtitle || resource.scene">
              <h3>适用范围</h3>
              <p>{{ resource.applicable_scope || resource.subtitle || resource.scene }}</p>
            </div>
            <div class="db-section">
              <h3>资源内容</h3>
              <div class="content-box">
                <pre>{{ resource.content || resource.body || '资源内容加载中…' }}</pre>
              </div>
            </div>
            <ResourceActions :resource="resource" :key="resource.id" />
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
      <div v-else class="panel loading-card" aria-hidden="true">
        <div class="sk sk-title" style="width:46%;height:28px;margin-bottom:16px"></div>
        <div class="sk sk-line" style="width:32%;margin-bottom:24px"></div>
        <div class="sk sk-line" style="margin-bottom:10px"></div>
        <div class="sk sk-line" style="width:90%;margin-bottom:10px"></div>
        <div class="sk sk-line" style="width:70%"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import ResourceActions from '@/components/ResourceActions.vue'
import { isFavorite, toggleFavorite } from '@/utils/v3Store'
import { useRoute } from 'vue-router'
import api from '@/api/client'

interface Resource {
  id: string; title: string; type?: string; subtitle?: string; scene?: string;
  source_organization?: string; source_url?: string; version?: string;
  review_status?: string; content?: string; body?: string;
  keywords?: string[] | string; copyright?: string; applicable_scope?: string; phrase_entries?: {id:string;system_tag:string;title:string;content:string}[];
}

const route = useRoute()
const resource = ref<Resource | null>(null)
const error = ref<Error | null>(null)
const faved = ref(false)
const favoriteMessage=ref('')
let loadToken=0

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

function loadFav(){faved.value=isFavorite(String(route.params.id))}
function toggleFav(){faved.value=toggleFavorite(String(route.params.id));favoriteMessage.value=faved.value?'已加入本机收藏。':'已移除收藏。'}
async function load(){
 const token=++loadToken;const id=String(route.params.id);resource.value=null;error.value=null;favoriteMessage.value='';loadFav();
 try{const data:any=await api.get('/public/resources/'+id);if(token!==loadToken)return;if(data?.id!==id||data.review_status!=='reviewed')throw Error('资源暂不可公开访问');resource.value=data}
 catch(e:any){if(token===loadToken)error.value=e}
}
watch(()=>route.params.id,load,{immediate:true})
</script>

<style lang="scss" scoped>
.detail-page { padding: 0 0 20px; }
.breadcrumb {
  display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
  font-size: 12px; color: #61717a; margin-bottom: 20px;
  a { color: #386c69; font-weight: 600; }
  a:hover { text-decoration: underline; }
  span { color: #465a61; overflow-wrap: anywhere; }
}

.detail-header { padding: 26px 28px; margin-bottom: 20px; border-radius: 15px; }
.detail-header h1 {
  margin: 0 0 14px; font-size: clamp(22px, 2.4vw, 27px); line-height: 1.4;
  color: #142d41; font-weight: 800; letter-spacing: -0.5px;
}
.dh-meta { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; margin-bottom: 18px; }
.rev-badge { padding: 3px 9px; border-radius: 6px; font-size: 12px; font-weight: 650; line-height: 1.5; }
.badge-pending { background: #fbf1dc; color: #8a6a2f; }
.badge-reviewed { background: #e4f1e8; color: #2b6850; }
.badge-rejected { background: #f9e9e7; color: #9c4a44; }
.dh-actions { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin: 0; }
.dh-actions p { margin: 0; width: 100%; font-size: 12px; color: #386c69; }
.btn-outline {
  display: inline-flex; align-items: center; min-height: 38px; padding: 9px 15px;
  border: 1px solid #dbe3e1; background: #fff; color: #142d41;
  border-radius: 8px; font-size: 13px; font-weight: 650; text-decoration: none;
  transition: background-color 0.15s ease, border-color 0.15s ease;
  &:hover { background: #eef1ed; border-color: #cdd9d5; color: #142d41; text-decoration: none; }
}

.detail-body { display: grid; grid-template-columns: minmax(0, 1fr) 286px; gap: 18px; align-items: start; }
.db-left { padding: 24px; border-radius: 15px; }
.db-section + .db-section { margin-top: 22px; padding-top: 22px; border-top: 1px solid #e9ede9; }
.db-section h3 { margin: 0 0 11px; font-size: 14px; color: #142d41; font-weight: 750; }
.content-box {
  background: #f4f6f2; border: 1px solid #e4e9e3; padding: 18px 20px; border-radius: 10px;
  max-height: 520px; overflow: auto;
  pre {
    margin: 0; font-family: inherit; white-space: pre-wrap; word-break: break-word;
    font-size: 13.5px; line-height: 1.85; color: #2c4048;
  }
}

.db-right { display: flex; flex-direction: column; gap: 14px; }
.db-right .card { padding: 18px; border-radius: 15px; }
.db-right h3 { margin: 0 0 11px; font-size: 13px; color: #142d41; font-weight: 750; }
.kw-list { display: flex; gap: 6px; flex-wrap: wrap; }
.muted { color: #61717a; font-size: 13px; margin: 0; }
.copyright { font-size: 13px; color: #5a6c73; margin: 0; line-height: 1.75; }

.error-box { padding: 40px 24px; text-align: center; border-radius: 15px; }
.error-box p { color: #5a6c73; font-size: 14px; margin: 0 0 14px; }
.loading-card { padding: 26px; min-height: 200px; border-radius: 15px; }
.phrase-row{padding:14px;border:1px solid #e0e5e3;border-radius:10px;margin:10px 0}
.phrase-row p{white-space:pre-wrap;line-height:1.75;margin:8px 0 0;overflow-wrap:anywhere}
@media (max-width: 820px) {
  .detail-body { grid-template-columns: minmax(0, 1fr); }
  .detail-header { padding: 20px; }
  .db-left { padding: 18px; }
}
</style>
