<template>
 <section class="reading-tools card">
  <h2>我的阅读记录</h2>
  <p>只保存这篇公开文章的编号、版本和勾选项，不保存临床记录或自由填写内容。版本变化后需重新复核。</p>
  <progress :value="checked.length" :max="learningSteps.length"></progress>
  <small>{{checked.length}} / {{learningSteps.length}} 项</small>
  <label v-for="(step,i) in learningSteps" :key="i"><input type="checkbox" :checked="checked.includes(i)" @change="toggle(i)">{{step}}</label>
  <div class="actions"><button @click="copyWorksheet">复制空白阅读笔记</button><button @click="save([])">重置阅读进度</button><router-link to="/workspace">我的工作台 →</router-link></div>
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
.reading-tools {
  margin: 28px 0; padding: 20px 22px; display: flex; flex-direction: column; gap: 11px;
  border-radius: 15px; border: 1px solid #e0e5e3; background: #fff; box-shadow: 0 5px 20px #18394d08;
}
.reading-tools h2 { font-size: 16px; color: #142d41; margin: 0; font-weight: 750; letter-spacing: -.2px; }
.reading-tools p, .reading-tools small { color: #61717a; margin: 0; font-size: 13px; line-height: 1.75; }
.reading-tools progress { width: 100%; height: 8px; accent-color: #386c69; }
.reading-tools label {
  display: flex; gap: 10px; align-items: flex-start; padding: 8px 6px; min-height: 40px;
  font-size: 13px; line-height: 1.65; color: #2c4048; border-radius: 8px; cursor: pointer;
  transition: background-color .15s ease;
}
.reading-tools label:hover { background: #f6f8f5; }
.reading-tools input { width: 17px; height: 17px; margin-top: 3px; flex: none; accent-color: #386c69; }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 9px; margin-top: 4px; }
.reading-tools button {
  min-height: 38px; padding: 9px 14px; border: 1px solid #dbe3e1; color: #142d41; background: #fff;
  border-radius: 8px; font-family: inherit; font-size: 13px; font-weight: 650; cursor: pointer;
  transition: background-color .15s ease, border-color .15s ease;
}
.reading-tools button:hover { background: #eef1ed; border-color: #cdd9d5; }
.actions button:first-child { background: #142d41; border-color: #142d41; color: #fff; }
.actions button:first-child:hover { background: #25465b; border-color: #25465b; }
.actions a { font-size: 13px; font-weight: 600; color: #386c69; text-decoration: none; padding: 6px 2px; }
.actions a:hover { text-decoration: underline; }
.reading-tools textarea {
  width: 100%; box-sizing: border-box; padding: 11px 12px; border: 1px solid #dbe2de;
  border-radius: 8px; font-family: inherit; font-size: 13px; color: #2c4048; background: #f8f9f6;
}
</style>