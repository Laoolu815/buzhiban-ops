<template>
 <div class="container toolbox">
  <header><p class="eyebrow">今晚不值班 · 个人学习空间</p><h1>我的工具箱</h1><p>收藏常用资源、继续工作清单与阅读任务。</p><p class="notice">无需登录。本页仅使用当前浏览器保存的编号与进度；共享电脑请谨慎使用。不要在本站保存患者资料。</p></header>
  <div class="overview"><div v-for="t in sections" :key="t.key"><strong>{{t.ids.length}}</strong><span>{{t.title}}</span></div></div>
  <p v-if="message" role="status" class="notice">{{message}}</p>
  <p v-if="loading" role="status">正在核验收藏与学习资源的公开状态…</p>
  <section v-for="group in sections" :key="group.key" class="card group">
   <div class="heading"><h2>{{group.title}}</h2><router-link :to="group.key==='learning'?'/learn':'/tools'">浏览更多 →</router-link></div>
   <p v-if="!group.ids.length" class="muted">还没有记录，从公开资源详情开始使用。</p>
   <div v-for="id in group.ids" :key="id" class="entry">
    <div class="entry-main">
     <router-link v-if="lookup(group.key,id)?.title" :to="(group.key==='learning'?'/learn/article/':'/tools/')+id">{{lookup(group.key,id)?.title}}</router-link>
     <span v-else>{{loading?'正在核验…':'暂时无法读取该记录对应的公开资源'}}</span>
     <small v-if="lookup(group.key,id)?.title">{{progressText(group.key,id)}}</small>
     <small v-else-if="!loading">可能尚未公开、已下架或网络异常；本地编号仍保留。</small>
    </div>
    <button @click="remove(group.key,id)">移除</button>
   </div>
  </section>
  <section class="card group"><h2>本地记录管理</h2><p class="muted">导出仅含已保存的资源编号、版本和勾选索引（不含正文、患者信息或登录凭据）。清除只影响工具箱三类数据，不影响账号及其他网站。</p><div class="actions"><button @click="reload" :disabled="loading">刷新公开状态</button><button @click="exportRecords">导出本地进度 JSON</button><button class="danger" @click="clear">清除工具箱数据</button></div></section>
 </div>
</template>
<script setup lang="ts">
import {ref,computed,onMounted,onUnmounted} from 'vue'
import api from '@/api/client'
import {browserStorage as storage,keys,readFavorites,write,localRecords,removeLocalRecord,clearWorkspace,checklistItems,checklistState,signature,learningSteps,learningState} from '@/utils/workspace.mjs'
type Group='favorites'|'checklists'|'learning'
interface Item {id:string;title:string;version?:string|number;type?:string;review_status?:string;content?:string;keywords?:string[]}
const favorites=ref<string[]>([]),checklists=ref<string[]>([]),learning=ref<string[]>([])
const sections=computed(()=>[{key:'favorites' as const,title:'我的收藏',ids:favorites.value},{key:'checklists' as const,title:'工作清单',ids:checklists.value},{key:'learning' as const,title:'阅读任务',ids:learning.value}])
const resources=ref<Record<string,Item>>({}),articles=ref<Record<string,Item>>({})
const loading=ref(false),message=ref('')
let request=0
function refresh(){favorites.value=readFavorites(storage);checklists.value=localRecords(storage,keys.checklists);learning.value=localRecords(storage,keys.learning)}
function lookup(group:Group,id:string){return (group==='learning'?articles.value:resources.value)[id]}
function progressText(group:Group,id:string){const row=lookup(group,id);if(!row)return '';if(group==='learning')return learningState(storage,id,row.version).length+' / '+learningSteps.length+' 项 · 以当前版本为准';if(group==='checklists'){const items=checklistItems(row);return items.length?checklistState(storage,id,signature(row.version,items),items.length).length+' / '+items.length+' 项 · 以当前版本为准':'此资源暂不支持交互清单'}return '已收藏 · '+(row.version?'版本 '+row.version:'版本未登记')}
async function reload(){const token=++request;refresh();loading.value=true;resources.value={};articles.value={};const tasks=[...new Set([...favorites.value,...checklists.value])].map(id=>({id,article:false})).concat(learning.value.map(id=>({id,article:true})))
 for(let i=0;i<tasks.length;i+=6){if(token!==request)return;await Promise.all(tasks.slice(i,i+6).map(async t=>{try{const row:any=await api.get(t.article?'/public/articles/'+t.id:'/public/resources/'+t.id);if(token===request&&row?.id===t.id&&typeof row.title==='string'){if(t.article)articles.value[t.id]=row;else resources.value[t.id]=row}}catch{/* unavailable; keep local id */}}))}
 if(token===request)loading.value=false
}
function remove(group:Group,id:string){const ok=group==='favorites'?write(storage,keys.favorites,readFavorites(storage).filter(x=>x!==id)):removeLocalRecord(storage,keys[group],id);message.value=ok?'本地记录已移除。':'浏览器未允许修改本地记录。';refresh()}
function clear(){if(!window.confirm('清除本机工具箱的收藏、清单和学习进度？此操作无法撤销。'))return;message.value=clearWorkspace(storage)?'已清除本机工具箱数据。':'未能清除所有记录，请检查浏览器存储设置。';reload()}
function exportRecords(){const data={schemaVersion:1,favorites:favorites.value,checklists:checklists.value.map(id=>{const r=resources.value[id];const items=checklistItems(r);return {id,version:r?.version??null,checked:items.length?checklistState(storage,id,signature(r?.version,items),items.length):null}}),learning:learning.value.map(id=>{const a=articles.value[id];return {id,version:a?.version??null,checked:a?learningState(storage,id,a.version):null}})};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='buzhiban-workspace-v27.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);message.value='已发起导出；不可读取资源的进度以 null 表示。'}
onMounted(()=>{reload();window.addEventListener('storage',reload)})
onUnmounted(()=>{request++;window.removeEventListener('storage',reload)})
</script>
<style scoped>
.toolbox{padding:32px 20px;max-width:1000px;margin:auto}.toolbox header{margin-bottom:20px}.eyebrow{font-size:13px;color:#377DA8;font-weight:600}.toolbox h1{color:#173653;font-size:32px;margin:8px 0}.toolbox p{line-height:1.7;color:#647582}.notice{background:#F5F2EA;padding:12px;border-radius:10px}.overview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.overview div{background:#173653;color:white;padding:18px;border-radius:14px;display:flex;flex-direction:column;gap:6px}.overview strong{font-size:28px;color:#FFC857}.overview span{font-size:14px}.group{margin:20px 0;padding:20px;border:1px solid #E0E8ED;border-radius:16px}.heading,.entry,.actions{display:flex;align-items:center;gap:12px;justify-content:space-between}.group h2{font-size:20px;color:#173653;margin:0 0 12px}.entry{border-top:1px solid #E0E8ED;padding:12px 0}.entry-main{min-width:0;overflow-wrap:anywhere;display:flex;flex-direction:column;gap:5px}.entry small,.muted{color:#647582;font-size:13px}.actions{justify-content:flex-start;flex-wrap:wrap}.toolbox button{min-height:44px;padding:8px 14px;border:1px solid #D8E4E9;color:#173653;background:#fff;border-radius:8px;cursor:pointer}.toolbox button.danger{color:#9E3434}.toolbox a{color:#173653;font-weight:600}@media(max-width:650px){.toolbox{padding:20px 16px}.overview div{padding:12px}.overview span{font-size:12px}.group{padding:16px}.heading{flex-wrap:wrap}.toolbox h1{font-size:26px}}
</style>