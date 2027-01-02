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
  <router-link to="/workspace" class="toolbox-link">打开我的工作台 →</router-link>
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
.tool-actions {
  margin-top: 22px; padding-top: 20px; border-top: 1px solid #e9ede9;
  display: flex; flex-direction: column; gap: 11px;
}
.tool-actions h3 { margin: 0; color: #142d41; font-size: 14px; font-weight: 750; }
.muted { color: #61717a; font-size: 13px; line-height: 1.75; margin: 0; }
.tool-actions button, .filters select, .filters input {
  min-height: 40px; padding: 9px 13px; border: 1px solid #dbe2de; border-radius: 8px;
  background: #fff; color: #142d41; font-family: inherit; font-size: 13px;
  transition: background-color .15s ease, border-color .15s ease;
}
.tool-actions button { align-self: flex-start; cursor: pointer; font-weight: 650; }
.tool-actions button:hover { background: #eef1ed; border-color: #cdd9d5; }
.tool-actions .primary { background: #142d41; border-color: #142d41; color: #fff; }
.tool-actions .primary:hover { background: #25465b; border-color: #25465b; }
.filters select:focus, .filters input:focus { outline: none; border-color: #9bb3ad; box-shadow: 0 0 0 3px rgba(56,108,105,.12); }
.progress-row, .filters { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.progress-row progress { flex: 1; height: 8px; accent-color: #386c69; }
.check {
  display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px;
  background: #f6f8f5; border-radius: 8px; line-height: 1.65; font-size: 13px;
  color: #2c4048; cursor: pointer; transition: background-color .15s ease;
}
.check:hover { background: #eef2ee; }
.check input { width: 17px; height: 17px; flex-shrink: 0; accent-color: #386c69; margin-top: 3px; }
.filters input { flex: 1; min-width: 130px; }
.phrase { border: 1px solid #e0e5e3; padding: 14px 16px; border-radius: 11px; background: #fbfcfa; }
.phrase strong { font-size: 13px; color: #142d41; }
.phrase p, pre { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.75; }
.phrase p { font-size: 13px; color: #33474e; margin: 6px 0 0; }
.feedback {
  padding: 10px 12px; background: #eef4ee; border: 1px solid #dde7dd;
  color: #2f5954; border-radius: 8px; font-size: 13px; margin: 0;
}
.manual { padding: 12px; background: #f4f6f2; border: 1px solid #e4e9e3; border-radius: 10px; font-size: 13px; }
.manual label { display: block; margin-bottom: 6px; color: #465a61; }
.manual textarea {
  display: block; width: 100%; margin: 8px 0; box-sizing: border-box; padding: 10px;
  border: 1px solid #dbe2de; border-radius: 8px; font-family: inherit; font-size: 13px;
  color: #2c4048; background: #fff;
}
.toolbox-link {
  min-height: 40px; display: flex; align-items: center; align-self: flex-start;
  color: #386c69; font-size: 13px; font-weight: 600; text-decoration: none;
}
.toolbox-link:hover { text-decoration: underline; }
</style>
