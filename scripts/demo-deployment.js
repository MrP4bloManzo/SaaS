const fs=require('node:fs');
const path=require('node:path');
const {schemaBundle}=require('../src/database-schema');
function demoSchema(company){return 'demo_'+company.slug.replaceAll('-','_');}
function schemaSql(company){
  const schema=demoSchema(company);
  return schemaBundle(schema).replaceAll("'saas:notifications:'",`'${schema}:notifications:'`)+`\nREVOKE ALL ON SCHEMA "${schema}" FROM PUBLIC,anon,authenticated;\nREVOKE ALL ON ALL TABLES IN SCHEMA "${schema}" FROM PUBLIC,anon,authenticated;\nREVOKE ALL ON ALL SEQUENCES IN SCHEMA "${schema}" FROM PUBLIC,anon,authenticated;\nREVOKE ALL ON ALL FUNCTIONS IN SCHEMA "${schema}" FROM PUBLIC,anon,authenticated;\n`;
}
function edgeFiles(company){
  const schema=demoSchema(company);
  const dir=path.join(__dirname,'..','supabase','functions','saas-api');
  let entry=fs.readFileSync(path.join(dir,'index.ts'),'utf8');
  entry=entry.replace("connection:{search_path:Deno.env.get('DATABASE_SCHEMA') || 'saas'}",`connection:{search_path:'${schema}'}`)
    .replace('secureCookies:true,allowedOrigins:',`secureCookies:true,cookieScope:'${schema}',allowedOrigins:`)
    .replace('baseUrl:Deno.env.get(\'SUPABASE_URL\'),apiKey:storageKey',`baseUrl:Deno.env.get('SUPABASE_URL'),apiKey:storageKey,bucket:'demo-${company.slug}-evidence'`)
    .replace("Deno.env.get('SUPABASE_URL'),storageKey);",`Deno.env.get('SUPABASE_URL'),storageKey,'${schema}:notifications:');`);
  if(entry.includes("Deno.env.get('DATABASE_SCHEMA')"))throw new Error('El esquema de demo no quedó fijado');
  return [{name:'index.ts',content:entry},{name:'deno.json',content:fs.readFileSync(path.join(dir,'deno.json'),'utf8')},...fs.readdirSync(path.join(dir,'shared')).map(name=>({name:'shared/'+name,content:fs.readFileSync(path.join(dir,'shared',name),'utf8')}))];
}
module.exports={demoSchema,schemaSql,edgeFiles};
