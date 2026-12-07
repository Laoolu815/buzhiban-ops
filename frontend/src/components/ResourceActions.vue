<template>
 <section class="tool-actions" v-if="resource.review_status==='reviewed'">
  <template v-if="template">
   <h3>空白教学模板</h3>
   <p class="muted">只复制带占位字段的原创教学框架；不在本站填写患者资料。请按院内规范及权限复核。</p>
   <button class="primary" @click="copy(template)">复制空白模板</button>
   <details><summary>查看复制内容</summary><pre>{{template}}</pre></details>
  </template>
  <template v-if="items.length">
   <h3>我的工作清单</h3>
   <p class="muted">仅保存本机勾选状态。资源版本或正文改变后重新确认；不替代真实临床交接或院内记录。</p>
   <div class="progress-row"><progress :value="checked.length" :max="items.length"></progress><span>{{checked.length}} / {{items.length}}</span></div>
   <label v-for="(item,i) in items" :key="i" class="check"><input type="checkbox" :checked="checked.includes(i)" @change="toggle(i)"><span>{{item}}</span></label>
   <button @click="save([])">重置本次清单</button>
  </template>
  <template v-if="resource.phrase_entries?.length">
   <h3>按系统与场景查找句式</h3>
   <p class="muted">句式仅供表达学习，不预填患者事实。复制功能仅对有占位符的原创句库开放。</p>
   <div class="filters"><select v-model="system" aria-label="系统分类"><option value="">全部系统</option><option v-for="s in systems" :key="s">{{s}}</option></select><input v-model="query" maxlength="100" placeholder="搜索场景或句式" aria-label="搜索句式"></div>
   <p class="muted">{{filtered.length}} / {{resource.phrase_entries.length}} 条</p>
   <p v-if="!filtered.length">暂无匹配句式，试试其他关键词。</p>
   <div v-for="q in filtered" :key="q.id" class="phrase"><strong>{{q.system_tag}} · {{q.title}}</strong><p>{{q.content}}</p><button v-if="canCopy(q.content)" @click="copy('教学表达占位句｜'+q.title+'\n'+q.content+'\n请根据实际核实事实填写；不得直接作为患者记录。')">复制占位句</button></div>
  </template>
  <p v-if="message" role="status" class="feedback">{{message}}</p>
  <div v-if="manual" class="manual"><label for="manual-copy">浏览器未允许自动复制，请手动选择复制</label><textarea id="manual-copy" readonly :value="manual" rows="5" @focus="selectText"></textarea><button @click="manual=''">关闭</button></div>
  <router-link to="/toolbox" class="toolbox-link">打开我的工具箱 →</router-link>
 </section>
</template>
<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import {browserStorage as storage,templateText,checklistItems,signature,checklistState,saveChecklist,isOwnedPack,filterPhrases} from '@/utils/workspace.mjs'
interface Phrase {id:string;system_tag:string;title:string;content:string}
interface Resource {id:string;title:string;type?:string;version?:string;content?:string;review_status?:string;keywords?:string[]|string;phrase_entries?:Phrase[]}
const props=defineProps<{resource:Resource}>()
const template=computed(()=>templateText(props.resource))
const items=computed(()=>checklistItems(props.resource))
const sig=computed(()=>signature(props.resource.version,items.value))
const checked=ref<number[]>([])
const system=ref(''),query=ref(''),message=ref(''),manual=ref('')
const systems=computed(()=>[...new Set((props.resource.phrase_entries||[]).map(q=>q.system_tag).filter(Boolean))])
const filtered=computed(()=>filterPhrases(props.resource.phrase_entries,system.value,query.value))
watch(()=>[props.resource.id,sig.value],()=>{checked.value=checklistState(storage,props.resource.id,sig.value,items.value.length);system.value='';query.value='';message.value='';manual.value=''},{immediate:true})
function save(next:number[]){checked.value=next;message.value=saveChecklist(storage,props.resource.id,sig.value,next,items.value.length)?'已保存本机勾选进度。':'浏览器未允许保存；本次勾选仅在当前页面有效。'}
function toggle(i:number){save(checked.value.includes(i)?checked.value.filter(x=>x!==i):[...checked.value,i])}
function canCopy(text:string){return isOwnedPack(props.resource,'P')&&/\[[^\]\n]+\]|［[^］\n]+］/.test(text)}
function selectText(e:FocusEvent){(e.target as HTMLTextAreaElement).select()}
async function copy(text:string){manual.value='';try{await navigator.clipboard.writeText(text);message.value='已复制。'}catch{manual.value=text;message.value='自动复制不可用。'}}
</script>
<style scoped>
.tool-actions{margin-top:24px;padding-top:20px;border-top:1px solid #E0E8ED;display:flex;flex-direction:column;gap:12px}.tool-actions h3{margin:0;color:#173653;font-size:19px}.muted{color:#647582;font-size:13px;line-height:1.7;margin:0}.tool-actions button,.filters select,.filters input{min-height:44px;padding:8px 14px;border:1px solid #D8E4E9;border-radius:10px;background:white;color:#173653}.tool-actions button{align-self:flex-start;cursor:pointer}.tool-actions .primary{background:#FFC857;border-color:#FFC857;font-weight:600}.progress-row,.filters{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.progress-row progress{flex:1;accent-color:#377DA8}.check{display:flex;gap:12px;align-items:flex-start;padding:13px;background:#F3F6F8;border-radius:10px;line-height:1.7}.check input{width:20px;height:20px;flex-shrink:0;accent-color:#377DA8;margin-top:3px}.filters input{flex:1;min-width:130px}.phrase{border:1px solid #E0E8ED;padding:14px;border-radius:12px}.phrase p,pre{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7}.feedback,.manual{padding:12px;background:#F5F2EA;border-radius:10px}.manual textarea{display:block;width:100%;margin:8px 0;box-sizing:border-box}.toolbox-link{min-height:44px;display:flex;align-items:center;color:#173653;font-weight:600}
</style>
