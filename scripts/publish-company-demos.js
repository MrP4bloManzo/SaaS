// Ejecutar únicamente con autorización para publicar. Ninguna credencial se escribe en public/.
const fs=require('node:fs');
const path=require('node:path');
const bcrypt=require('bcryptjs');
const companies=require('./demo-companies');
const {jobs}=require('./company-demos');
const {schemaSql,demoSchema,edgeFiles}=require('./demo-deployment');
const ref='qgfnfpxjenjzmmdctqtp';
const projectRoot=path.resolve(__dirname,'..');
const privateRoot=path.join(projectRoot,'.local','company-demos');
const quote=value=>"'"+String(value).replaceAll("'","''")+"'";
function managementToken(){
  if(process.env.SUPABASE_ACCESS_TOKEN)return process.env.SUPABASE_ACCESS_TOKEN;
  const text=fs.readFileSync(path.join(projectRoot,'.local','supabase-management.env'),'utf8').replace(/^\uFEFF/,'').trim();
  return text.slice(text.indexOf('=')+1);
}
async function request(route,options={}){
  const response=await fetch(`https://api.supabase.com/v1/projects/${ref}`+route,{...options,headers:{Authorization:'Bearer '+managementToken(),...options.headers},signal:AbortSignal.timeout(120000)});
  if(!response.ok)throw new Error(`Supabase ${route}: HTTP ${response.status}`);
  return response.json();
}
const sql=query=>request('/database/query',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query})});
async function seedSql(company,access){
  const hash=await bcrypt.hash(access.password,12);
  const statements=jobs[company.sector].map((job,i)=>{
    const complete=i===2;
    return `INSERT INTO tickets(folio,company_id,client,project,site_id,access_folio,service_type,site_name,region,address,scope,logistics_owner,idc_owner,created_by,status,logistics_status,progress,agreed_amount,payment_status,scheduled_at,result,closed_by,closed_at,close_checklist)
    VALUES(${quote('DEMO-00'+(i+1))},firm,${quote(company.name)},${quote(job+' (ejemplo)')},'',${quote('ENT-DEMO-'+(i+1))},${quote(job)},${quote('Sitio '+(i+1)+' (ficticio)')},'Colima','Domicilio ficticio — no visitar','Simulación para evaluar el SaaS. Sin trabajos ni clientes reales.',coordinator,technician,owner,${quote(['assigned','in_progress','completed'][i])},'ready',${[0,50,100][i]},${[1500,2500,3500][i]},${quote(complete?'paid':'pending')},NOW()+INTERVAL '${complete?-1:i} day',${quote(complete?'Servicio simulado completado.':'')},${complete?'owner':'NULL'},${complete?'NOW()':'NULL'},${quote(JSON.stringify(Array(6).fill(complete)))}::jsonb) RETURNING id INTO ticket;
    INSERT INTO ticket_notes(ticket_id,author_id,note_type,body) VALUES(ticket,owner,'note','Ejemplo ficticio. Importes ilustrativos; no son cotizaciones de la empresa.');
    INSERT INTO ticket_events(ticket_id,actor_id,event_type,details) VALUES(ticket,owner,'ticket_created','{"demo":true}'::jsonb);`;
  }).join('\n');
  return `BEGIN; SET LOCAL search_path TO "${demoSchema(company)}";
  DO $seed$ DECLARE owner BIGINT; firm BIGINT; coordinator BIGINT; technician BIGINT; ticket BIGINT;
  BEGIN
   IF NOT EXISTS(SELECT 1 FROM users WHERE email=${quote(access.email)}) THEN
    INSERT INTO users(name,email,password_hash,role) VALUES(${quote('Demo '+company.name)},${quote(access.email)},${quote(hash)},'director') RETURNING id INTO owner;
    INSERT INTO companies(name) VALUES(${quote(company.name)}) RETURNING id INTO firm;
    INSERT INTO employees(name,kind) VALUES('Coordinación (ficticia)','logistics') RETURNING id INTO coordinator;
    INSERT INTO employees(name,kind) VALUES('Técnico (ficticio)','idc') RETURNING id INTO technician;
    INSERT INTO employee_coverage(employee_id,state_name) VALUES(technician,'Colima'),(technician,'Jalisco');
    ${statements}
   END IF;
  END $seed$; COMMIT;`;
}
function accessFor(company){return JSON.parse(fs.readFileSync(path.join(privateRoot,company.slug,'access.json'),'utf8'));}
async function publish(company){
  const access=accessFor(company);
  await sql(schemaSql(company));
  await sql(await seedSql(company,access));
  const schema=demoSchema(company);
  const check=await sql(`SELECT (SELECT count(*)::int FROM "${schema}".users) AS accounts,(SELECT count(*)::int FROM "${schema}".tickets) AS tickets,(SELECT bool_and(relrowsecurity) FROM pg_class WHERE relnamespace='${schema}'::regnamespace AND relkind='r') AS rls,has_schema_privilege('anon','${schema}','USAGE') AS anonymous_access`);
  if(check[0].accounts<1||check[0].tickets<3||!check[0].rls||check[0].anonymous_access)throw new Error('La verificación de privacidad o datos falló: '+company.name);
  const form=new FormData();
  form.append('metadata',JSON.stringify({name:'demo-'+company.slug,entrypoint_path:'index.ts',import_map_path:'deno.json',verify_jwt:false}));
  for(const file of edgeFiles(company))form.append('file',new Blob([file.content],{type:'application/octet-stream'}),file.name);
  const result=await request('/functions/deploy?slug=demo-'+company.slug,{method:'POST',body:form});
  if(result.status!=='ACTIVE')throw new Error('La API no está activa: '+company.name);
  console.log('Publicada API privada: '+company.name);
}
async function verify(company,foreign){
  const base=`https://${ref}.supabase.co/functions/v1/demo-${company.slug}`;
  const response=await fetch(base+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(accessFor(company)),signal:AbortSignal.timeout(60000)});
  if(response.status!==200)throw new Error('Acceso '+company.name+': HTTP '+response.status);
  const {token}=await response.json();
  try{
    const data=await fetch(base+'/api/tickets',{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(60000)});
    const tickets=await data.json();
    if(data.status!==200||tickets.tickets.length<3||tickets.tickets.some(t=>t.client!==company.name))throw new Error('Los datos no corresponden a '+company.name);
    const other=`https://${ref}.supabase.co/functions/v1/demo-${foreign.slug}`;
    const cross=await fetch(other+'/api/tickets',{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(60000)});
    if(cross.status!==401)throw new Error('La sesión cruzada no fue rechazada');
    const anonymous=await fetch(base+'/api/tickets',{signal:AbortSignal.timeout(60000)});
    if(anonymous.status!==401)throw new Error('El acceso anónimo no fue rechazado');
    const browser=await fetch(base+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://mrp4blomanzo.github.io','x-fc-client':'browser','x-fc-csrf':'1'},body:JSON.stringify(accessFor(company)),signal:AbortSignal.timeout(60000)});
    const cookie=browser.headers.get('set-cookie');
    if(browser.status!==200||!cookie?.startsWith('__Host-fc_session_'+demoSchema(company)+'='))throw new Error('Cookie de demo incorrecta');
    const logout=await fetch(base+'/api/auth/logout',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://mrp4blomanzo.github.io','x-fc-csrf':'1',Cookie:cookie.split(';')[0]},body:'{}'});
    if(logout.status!==200)throw new Error('No se pudo cerrar la sesión de navegador');
    console.log('Verificada: '+company.name+' — acceso, datos propios, cookie y rechazo de sesión ajena');
  }finally{await fetch(base+'/api/auth/logout',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:'{}'});}
}
function invitations(){
  const parts=['# Demos publicadas: mensajes y accesos privados','','Enviar a cada empresa únicamente su mensaje. Los contactos se recibieron del usuario y no están verificados. No se ha enviado ningún correo.',''];
  for(const c of companies){
    const a=accessFor(c),url='https://mrp4blomanzo.github.io/SaaS/?demo='+c.slug;
    const message=`Hola, equipo de ${c.name}:\n\nLes comparto una demo del sistema de gestión de servicios para que puedan probar el seguimiento de trabajos, coordinación del equipo y reportes.\n\nEnlace: ${url}\nUsuario: ${a.email}\nContraseña: ${a.password}\n\nIncluye tres servicios ficticios. Los nombres, actividades e importes son ejemplos para evaluar el sistema. Pueden crear servicios, actualizar avances y revisar los reportes.\n\nQuedo atento a sus comentarios.\n`;
    fs.writeFileSync(path.join(privateRoot,c.slug,'INVITACION.txt'),message,{mode:0o600});
    parts.push('## '+c.name,'','Contacto: '+(c.contactEmail||'Pendiente de verificar'),'','```text',message.trimEnd(),'```','');
  }
  fs.writeFileSync(path.join(privateRoot,'PARA-ENVIAR.md'),parts.join('\n'),{mode:0o600});
  console.log('Mensajes privados: .local/company-demos/PARA-ENVIAR.md');
}
async function main(){
  const action=process.argv[2];
  if(action==='publish'){for(const c of companies)await publish(c);}
  else if(action==='verify'){for(let i=0;i<companies.length;i++)await verify(companies[i],companies[(i+1)%companies.length]);}
  else if(action==='invitations')invitations();
  else throw new Error('Usa publish, verify o invitations');
}
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports={seedSql};
