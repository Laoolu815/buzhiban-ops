<template>
 <section class="reading-tools card">
  <h2>我的阅读记录</h2>
  <p>只保存这篇公开文章的编号、版本和勾选项，不保存临床记录或自由填写内容。版本变化后需重新复核。</p>
  <progress :value="checked.length" :max="learningSteps.length"></progress>
  <small>{{checked.length}} / {{learningSteps.length}} 项</small>
  <label v-for="(step,i) in learningSteps" :key="i"><input type="checkbox" :checked="checked.includes(i)" @change="toggle(i)">{{step}}</label>
  <div class="actions"><button @click="copyWorksheet">复制空白阅读笔记</button><button @click="save([])">重置阅读进度</button><router-link to="/toolbox">我的工具箱 →</router-link></div>
  <p role="status" v-if="message">{{message}}</p>
  <div v-if="manual"><label for="reading-copy">请手动复制下方空白笔记</label><textarea id="reading-copy" readonly rows="8" :value="manual" @focus="selectText"></textarea><button @click="manual=''">关闭</button></div>
 </section>
</template>
<script setup lang="ts">
import {ref,watch} from 'vue'
import {browserStorage as storage,learningSteps,learningState,saveLearning,readingWorksheet} from '@/utils/workspace.mjs'
const props=defineProps<{article:{id:string;title:string;version?:number;source_note?:string}}>()
const checked=ref<number[]>([]),message=ref(''),manual=ref('')
watch(()=>[props.article.id,props.article.version],()=>{checked.value=learningState(storage,props.article.id,props.article.version);message.value='';manual.value=''},{immediate:true})
function save(next:number[]){checked.value=next;message.value=saveLearning(storage,props.article.id,props.article.version,next)?'已保存本机学习进度。':'浏览器未允许保存；当前页面进度暂时有效。'}
function toggle(i:number){save(checked.value.includes(i)?checked.value.filter(x=>x!==i):[...checked.value,i])}
function selectText(e:FocusEvent){(e.target as HTMLTextAreaElement).select()}
async function copyWorksheet(){const value=readingWorksheet(props.article.title,props.article.version,props.article.source_note);manual.value='';try{await navigator.clipboard.writeText(value);message.value='已复制空白阅读笔记。'}catch{manual.value=value;message.value='自动复制不可用，请手动复制。'}}
</script>
<style scoped>
.reading-tools{margin:24px 0;padding:20px;display:flex;flex-direction:column;gap:12px;border-radius:16px;border:1px solid #E0E8ED}.reading-tools h2{font-size:20px;color:#173653;margin:0}.reading-tools p,.reading-tools small{color:#647582;margin:0;font-size:14px;line-height:1.7}.reading-tools progress{width:100%;accent-color:#377DA8}.reading-tools label{display:flex;gap:12px;align-items:center;padding:8px;min-height:36px}.reading-tools input{width:20px;height:20px;accent-color:#377DA8}.actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.reading-tools button{min-height:44px;border:1px solid #D8E4E9;color:#173653;background:#fff;border-radius:8px;padding:10px;cursor:pointer}.actions button:first-child{background:#FFC857;border-color:#FFC857;font-weight:600}.reading-tools textarea{width:100%;box-sizing:border-box}
</style>