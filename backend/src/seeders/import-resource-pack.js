'use strict';
const fs = require('node:fs');
function validatePack(pack, uuidFor) {
  const fail = msg => { throw new Error(msg) };
  const text = (s,n=10000) => typeof s==='string' && s.trim().length>0 && s.length<=n;
  const uuid = s => typeof s==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(s);
  const tags = new Set(['通用','呼吸','循环','消化','泌尿','神经','内分泌','血液','感染','产科','儿科','外科']);
  const types = new Set(['template','checklist','phrase_library']);
  const ids=new Set(), external=new Set(), names=new Set();
  const take = (x) => {
    if(!text(x.externalId,100) || !/^BZB-[TCP]-[a-z0-9-]+$/.test(x.externalId) || !uuid(x.id) || ids.has(x.id) || external.has(x.externalId) || (uuidFor && uuidFor(x.externalId,pack.namespace)!==x.id)) fail('Invalid or duplicate ID: '+x.externalId);
    ids.add(x.id);external.add(x.externalId);
  };
  if(!pack || pack.schemaVersion!==1 || !['BZB-resource-v2.5-pilot','BZB-resource-v2.6-expansion'].includes(pack.packId) || pack.namespace!=='2abff6dc-5d94-4dc2-bc53-c7c1984b36c9' || pack.releaseStatus!=='draft' || !Array.isArray(pack.resources) || !pack.resources.length || pack.resources.length>1000) fail('Invalid draft pack');
  let phraseCount=0;
  for(const r of pack.resources){
    take(r);
    const key=r.type+':'+r.title;
    if(!types.has(r.type) || !text(r.title,255) || names.has(key) || !text(r.subtitle,255) || !text(r.content,30000) || !text(r.applicableScope,255) || !text(r.version,32) || !text(r.copyrightNote,2000)) fail('Invalid resource: '+r.externalId);
    names.add(key);
    if(r.status!=='draft' || r.reviewStatus!=='pending_source_verification' || r.verifiedSource!==false) fail('Pack must remain pending: '+r.externalId);
    if(!r.source || !text(r.source.title,255) || !text(r.source.organization,255) || !text(r.source.version,64) || !text(r.source.verification,1000) || !text(r.source.url,512) || !/^https:\/\//.test(r.source.url)) fail('Missing provenance: '+r.externalId);
    if(r.departmentSlug!==null && !/^[a-z0-9-]{1,64}$/.test(r.departmentSlug||'')) fail('Bad department slug');
    if(!['clinical-flash','survival-guide'].includes(r.categorySlug) || !Array.isArray(r.keywords) || !r.keywords.every(k=>text(k,255)) || !Array.isArray(r.phrases) || (r.type==='phrase_library'?!r.phrases.length:r.phrases.length!==0)) fail('Invalid classification: '+r.externalId);
    for(const q of r.phrases){
      take(q);
      if(!q.externalId.startsWith(r.externalId+'-') || !tags.has(q.systemTag) || !text(q.title,255) || !text(q.content,3000) || !Number.isInteger(q.sortOrder) || q.sortOrder<1) fail('Bad phrase '+q.externalId);
      phraseCount++;
    }
  }
  return {resources:pack.resources.length,phrases:phraseCount};
}
async function applyPack(pack, models) {
  validatePack(pack);
  const {sequelize,Resource,PhraseLibraryEntry,Department,ContentCategory}=models;
  return sequelize.transaction(async transaction=>{
    const opts={transaction,paranoid:false};
    await sequelize.query("SELECT pg_advisory_xact_lock(25012026)",{transaction});
    const report={created:0,phrasesCreated:0,skippedExisting:0,skippedTitle:0,conflicts:[]};
    for(const r of pack.resources){
      const existing=await Resource.findByPk(r.id,opts);
      if(existing){report.skippedExisting++;continue;}
      const duplicate=await Resource.findOne({where:{type:r.type,title:r.title},...opts});
      if(duplicate){report.skippedTitle++;report.conflicts.push(r.externalId);continue;}
      const dept=r.departmentSlug?await Department.findOne({where:{slug:r.departmentSlug},transaction}):null;
      const category=await ContentCategory.findOne({where:{slug:r.categorySlug},transaction});
      if((r.departmentSlug&&!dept)||!category)throw new Error('Missing existing classification for '+r.externalId);
      await Resource.create({
        id:r.id,type:r.type,title:r.title,subtitle:r.subtitle,content:r.content+'\n\n来源索引：'+r.source.title+'；'+r.source.version+'\n来源状态：'+r.source.verification+'\n外部编号：'+r.externalId,
        departmentId:dept?.id??null,categoryId:category.id,sourceUrl:r.source.url,sourceOrganization:r.source.organization,version:r.version,applicableScope:r.applicableScope,copyrightNote:r.copyrightNote,keywords:[...r.keywords,r.externalId],
        status:'draft',reviewStatus:'pending_source_verification',verifiedSource:false,medicalReviewerId:null,reviewedAt:null,isFeatured:false
      },{transaction});
      for(const q of r.phrases){
        await PhraseLibraryEntry.create({id:q.id,resourceId:r.id,systemTag:q.systemTag,title:q.title,content:q.content,sortOrder:q.sortOrder},{transaction});
        report.phrasesCreated++;
      }
      report.created++;
    }
    return report;
  });
}
async function main(){
  const args=process.argv.slice(2);const file=args[0];
  if(!file || args.slice(1).some(a=>a!=='--apply'))throw new Error('Usage: node src/seeders/import-resource-pack.js <draft.json> [--apply]');
  const pack=JSON.parse(fs.readFileSync(file,'utf8'));const {v5}=require('uuid');
  console.log(JSON.stringify({mode:args.includes('--apply')?'apply':'validate-only',...validatePack(pack,v5)}));
  if(!args.includes('--apply'))return;
  require('dotenv').config();
  if(process.env.NODE_ENV==='production' || process.env.BZB_ALLOW_RESOURCE_IMPORT!=='1' || !process.env.DATABASE_URL)throw new Error('Apply requires explicit BZB_ALLOW_RESOURCE_IMPORT=1 and an approved non-production DATABASE_URL');
  const models=require('../models');try {console.log(JSON.stringify(await applyPack(pack,models)));}finally{await models.sequelize.close();}
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={validatePack,applyPack};
