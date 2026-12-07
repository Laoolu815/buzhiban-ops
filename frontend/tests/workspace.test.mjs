import assert from 'node:assert/strict'
import {keys,readFavorites,toggleFavorite,templateText,checklistItems,signature,checklistState,saveChecklist,learningState,saveLearning,filterPhrases,clearWorkspace,readingWorksheet} from '../src/utils/workspace.mjs'
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
const id='11111111-1111-4111-8111-111111111111'
const checks=[]
function check(name,condition){assert.ok(condition,name);checks.push(name)}
storage.setItem(keys.favorites,JSON.stringify([id,id,'bad']))
check('existing UUID favorites preserved and deduplicated',readFavorites(storage).length===1)
check('toggle removes',toggleFavorite(storage,id).ids.length===0)
check('toggle adds',toggleFavorite(storage,id).ids[0]===id)
const t={id,title:'Blank',type:'template',review_status:'reviewed',version:'1',keywords:['BZB-T-test'],content:'提示\n1. A：[事实]\n2. B：[依据]\n\n来源索引：test'}
check('copy original placeholder framework',templateText(t).includes('1. A：[事实]'))
check('deny unreviewed copy',!templateText({...t,review_status:'pending'}))
check('deny unmarked legacy copy',!templateText({...t,keywords:[]}))
check('deny prefilled line',!templateText({...t,content:'1. A: normal\n2. B: [data]'}))
const c={...t,type:'checklist',keywords:['BZB-C-test'],content:'1. A\n2. B\n\n来源索引：test'}
const items=checklistItems(c),sig=signature('1',items)
check('checklist parsing',items.length===2)
check('checklist save',saveChecklist(storage,id,sig,[0,1,7,0],2))
check('restore valid checks',checklistState(storage,id,sig,2).join(',')==='0,1')
check('reset on version change',checklistState(storage,id,signature('2',items),2).length===0)
check('reset on edited content',checklistState(storage,id,signature('1',['A','changed']),2).length===0)
check('reading save',saveLearning(storage,id,1,[0,2,8]))
check('reading restore',learningState(storage,id,1).join(',')==='0,2')
check('reading version reset',learningState(storage,id,2).length===0)
check('phrase search',filterPhrases([{system_tag:'神经',title:'检查',content:'[事实]'},{system_tag:'呼吸',title:'检查',content:'[事实]'}],'神经','检查').length===1)
check('worksheet',readingWorksheet('study',1,'https://example.com').includes('待核实的问题'))
const bad={getItem:()=>{throw Error('blocked')},setItem:()=>{throw Error('blocked')},removeItem:()=>{throw Error('blocked')}}
check('storage denied safely',toggleFavorite(bad,id).ok===false&&saveLearning(bad,id,1,[0])===false)
storage.setItem('buzhiban_token','unchanged')
check('clear only workspace',clearWorkspace(storage)&&storage.getItem('buzhiban_token')==='unchanged'&&readFavorites(storage).length===0)
console.log(checks.length+' checks passed')
