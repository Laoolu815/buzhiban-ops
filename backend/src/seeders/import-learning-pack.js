'use strict';
const fs=require('node:fs');
function validate(pack,uuidFor){
 const required=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
 if(!pack||pack.schemaVersion!==1||pack.packId!=='BZB-learning-v2.6'||pack.namespace!=='2abff6dc-5d94-4dc2-bc53-c7c1984b36c9'||pack.releaseStatus!=='draft'||!Array.isArray(pack.articles)||!pack.articles.length||pack.articles.length>500)throw Error('Invalid draft article pack');
 const ids=new Set(),slugs=new Set();
 for(const a of pack.articles){
  if(!/^BZB-A-(nav|topic|research)-[a-z0-9-]+$/.test(a.externalId)||!required(a.id,36)||uuidFor(a.externalId,pack.namespace)!==a.id||ids.has(a.id)||a.slug!==a.externalId.toLowerCase()||slugs.has(a.slug))throw Error('Invalid or duplicate article ID');
  ids.add(a.id);slugs.add(a.slug);
  const kind={'nav':'指南导航','topic':'专科学习','research':'科研入门'}[a.externalId.split('-')[2]];
  if(a.kind!==kind||!required(a.title,255)||!a.title.startsWith('['+kind+'] ')||a.status!=='draft'||a.reviewStatus!=='pending'||a.version!==1||a.categorySlug!=='white-growth'||!required(a.excerpt,3000)||!required(a.body,30000)||!required(a.sourceNote,5000)||!required(a.copyrightInfo,3000)||!a.source||!required(a.source.url,512)||!/^https:\/\//.test(a.source.url)||!a.sourceNote.includes(a.source.url)||!Array.isArray(a.keywords)||!a.keywords.every(k=>required(k,255))||!Array.isArray(a.relatedResourceIds)||!a.relatedResourceIds.every(id=>typeof id==='string'&&/^[0-9a-f-]{36}$/.test(id)))throw Error('Invalid draft: '+a.externalId);
 }
 return {articles:ids.size};
}
async function apply(pack,models,uuidFor){
 validate(pack,uuidFor);
 const {sequelize,Article,ContentCategory,Resource}=models;
 return sequelize.transaction(async transaction=>{
  await sequelize.query('SELECT pg_advisory_xact_lock(26012026)',{transaction});
  const category=await ContentCategory.findOne({where:{slug:'white-growth'},transaction});
  if(!category)throw Error('Missing white-growth category');
  const report={created:0,skipped:0,conflicts:[],missingRelations:[]};
  for(const a of pack.articles){
   if(await Article.findByPk(a.id,{transaction,paranoid:false})){report.skipped++;continue;}
   if(await Article.findOne({where:{slug:a.slug},transaction,paranoid:false})||await Article.findOne({where:{title:a.title},transaction,paranoid:false})){report.conflicts.push(a.externalId);continue;}
   const related=[];
   for(const id of a.relatedResourceIds){
    if(await Resource.findByPk(id,{transaction}))related.push(id);else report.missingRelations.push({article:a.externalId,resource:id});
   }
   if(related.length!==a.relatedResourceIds.length)continue;
   await Article.create({id:a.id,slug:a.slug,title:a.title,categoryId:category.id,excerpt:a.excerpt,body:a.body,sourceNote:a.sourceNote,copyrightInfo:a.copyrightInfo,keywords:[...a.keywords,...related.map(id=>'bzb-resource:'+id)],status:'draft',reviewStatus:'pending',version:1,publishedAt:null,isFeatured:false},{transaction});report.created++;
  }
  return report;
 });
}
async function main(){const args=process.argv.slice(2);if(!args[0]||args.slice(1).some(x=>x!=='--apply'))throw Error('Usage: node src/seeders/import-learning-pack.js <draft.json> [--apply]');const {v5}=require('uuid');const pack=JSON.parse(fs.readFileSync(args[0],'utf8'));console.log(JSON.stringify({mode:args.includes('--apply')?'apply':'validate-only',...validate(pack,v5)}));if(!args.includes('--apply'))return;require('dotenv').config();if(process.env.NODE_ENV==='production'||process.env.BZB_ALLOW_RESOURCE_IMPORT!=='1'||!process.env.DATABASE_URL)throw Error('Requires approved non-production DB and explicit opt-in');const models=require('../models');try{console.log(JSON.stringify(await apply(pack,models,v5)));}finally{await models.sequelize.close();}}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={validate,apply};
