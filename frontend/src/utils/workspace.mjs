export const keys = Object.freeze({favorites:'user_favorites',checklists:'bzb_checklists_v27',learning:'bzb_learning_v27'})
export const validId = id => typeof id==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
export function read(storage,key,fallback){
 try{const raw=storage.getItem(key);return raw===null?fallback:JSON.parse(raw)}catch{return fallback}
}
export function write(storage,key,value){try{storage.setItem(key,JSON.stringify(value));return true}catch{return false}}
export function readFavorites(storage){
 const raw=read(storage,keys.favorites,[])
 return Array.isArray(raw)?[...new Set(raw.filter(validId))]:[]
}
export function toggleFavorite(storage,id){
 const list=readFavorites(storage)
 if(!validId(id))return {ok:false,ids:list}
 const next=list.includes(id)?list.filter(x=>x!==id):[...list,id]
 return write(storage,keys.favorites,next)?{ok:true,ids:next}:{ok:false,ids:list}
}
export function numberedItems(text){
 if(typeof text!=='string')return []
 const body=text.split(/\n\s*来源索引[：:]/)[0]
 const items=body.split(/\r?\n/).map(l=>l.match(/^\s*\d+[.、)]\s+(.+)$/)?.[1]?.trim()).filter(Boolean)
 return items.length>=2&&items.length<=40&&items.every(x=>x.length<=500)?items:[]
}
export function isOwnedPack(resource,kind){
 const k=resource?.keywords
 return resource?.review_status==='reviewed'&&Array.isArray(k)&&k.some(x=>typeof x==='string'&&new RegExp('^BZB-'+kind+'-[a-z0-9-]+$').test(x))
}
export function templateText(resource){
 if(resource?.type!=='template'||!isOwnedPack(resource,'T'))return ''
 const items=numberedItems(resource.content)
 if(!items.length||!items.every(x=>/\[[^\]\n]+\]|［[^］\n]+］/.test(x)))return ''
 return '教学空白框架｜'+resource.title+'｜版本 '+(resource.version||'未登记')+'\n仅在获准的院内系统按真实事实填写，按院内规范及权限复核；不得直接作为患者记录。\n\n'+items.map((x,i)=>(i+1)+'. '+x).join('\n')
}
export function checklistItems(resource){
 return resource?.type==='checklist'&&isOwnedPack(resource,'C')?numberedItems(resource.content):[]
}
// Use exact reviewed public item text plus version as the revision identity; never store user-entered text.
export function signature(version,items){return JSON.stringify([String(version||''),items])}
function objectStore(storage,key){const raw=read(storage,key,{});return raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}}
export function checklistState(storage,id,sig,count){
 const row=validId(id)?objectStore(storage,keys.checklists)[id]:null
 return row&&row.signature===sig&&Array.isArray(row.checked)?[...new Set(row.checked.filter(i=>Number.isInteger(i)&&i>=0&&i<count))]:[]
}
export function saveChecklist(storage,id,sig,checked,count){
 if(!validId(id)||typeof sig!=='string'||sig.length>25000||!Number.isInteger(count)||count<2||count>40)return false
 const all=objectStore(storage,keys.checklists)
 all[id]={signature:sig,checked:[...new Set(checked.filter(i=>Number.isInteger(i)&&i>=0&&i<count))]}
 return write(storage,keys.checklists,all)
}
export const learningSteps=Object.freeze(['阅读原始资料','核对来源、版本和适用范围','整理非敏感问题并复盘'])
export function learningState(storage,id,version){
 const row=validId(id)?objectStore(storage,keys.learning)[id]:null
 return row&&row.version===String(version||'')&&Array.isArray(row.checked)?[...new Set(row.checked.filter(i=>Number.isInteger(i)&&i>=0&&i<learningSteps.length))]:[]
}
export function saveLearning(storage,id,version,checked){
 if(!validId(id))return false
 const all=objectStore(storage,keys.learning)
 all[id]={version:String(version||''),checked:[...new Set(checked.filter(i=>Number.isInteger(i)&&i>=0&&i<learningSteps.length))]}
 return write(storage,keys.learning,all)
}
export function localRecords(storage,key){
 const raw=objectStore(storage,key)
 return Object.keys(raw).filter(validId)
}
export function removeLocalRecord(storage,key,id){
 if(![keys.learning,keys.checklists].includes(key)||!validId(id))return false
 const all=objectStore(storage,key);delete all[id];return write(storage,key,all)
}
export function clearWorkspace(storage){
 try{for(const key of Object.values(keys))storage.removeItem(key);return true}catch{return false}
}
export function filterPhrases(phrases,system,query){
 const q=String(query||'').trim().toLowerCase()
 return (Array.isArray(phrases)?phrases:[]).filter(p=>(!system||p.system_tag===system)&&(!q||[p.title,p.content,p.system_tag].some(x=>String(x||'').toLowerCase().includes(q))))
}
export function readingWorksheet(title,version,source){
 return '非敏感文献阅读笔记（空白模板）\n主题：'+title+'\n资料版本：'+(version||'未登记')+'\n来源索引：'+(source||'请核对原文')+'\n\n1. 阅读问题：[ ]\n2. 原文出处、作者及日期：[ ]\n3. 研究设计或文件适用范围：[ ]\n4. 主要观点及证据局限：[ ]\n5. 待核实的问题：[ ]\n6. 下一步学习行动：[ ]\n\n请勿记录患者身份或病历；不作为诊疗依据。'
}

export const browserStorage={getItem:key=>window.localStorage.getItem(key),setItem:(key,value)=>window.localStorage.setItem(key,value),removeItem:key=>window.localStorage.removeItem(key)}
