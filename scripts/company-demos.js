const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const companies = require('./demo-companies');
const { createLocalPool } = require('../src/local-pool');
const { schemaBundle } = require('../src/database-schema');
const root = path.resolve(__dirname,'..');
const demoRoot = path.join(root,'.local','company-demos');
const jobs = {
  redes:['Instalación de enlace de prueba','Diagnóstico de conectividad','Mantenimiento de nodo'],
  infraestructura:['Inspección de instalación','Mantenimiento preventivo','Entrega de proyecto técnico'],
  soporte:['Diagnóstico de equipo','Mantenimiento de computadoras','Instalación de estación de trabajo'],
  climatizacion:['Instalación de aire acondicionado','Mantenimiento de climatización','Diagnóstico de enfriamiento'],
  energia:['Inspección de sistema eléctrico','Mantenimiento de instalación energética','Verificación de suministro'],
  seguridad:['Instalación de alarma','Mantenimiento de videovigilancia','Verificación de sensores']
};

async function prepareCompany(company, baseDir=demoRoot) {
  const dir=path.join(baseDir,company.slug);
  fs.mkdirSync(dir,{recursive:true});
  const credentialFile=path.join(dir,'access.json');
  // Guardar primero permite recuperar una preparación interrumpida sin cambiar claves.
  if(!fs.existsSync(credentialFile)) {
    fs.writeFileSync(credentialFile,JSON.stringify({email:`demo@${company.slug}.test`,password:crypto.randomBytes(24).toString('base64url')},null,2),{mode:0o600,flag:'wx'});
  }
  const access=JSON.parse(fs.readFileSync(credentialFile,'utf8'));
  const pool=createLocalPool(path.join(dir,'db'));
  try {
    await pool.initialize(schemaBundle('saas'));
    await pool.query('SET search_path TO saas');
    const c=await pool.connect();
    try {
      await c.query('BEGIN');
      const existing=await c.query('SELECT id FROM users WHERE email=$1',[access.email]);
      if(!existing.rows.length) {
        const user=(await c.query("INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,'director') RETURNING id",[`Demo ${company.name}`,access.email,await bcrypt.hash(access.password,12)])).rows[0];
        const firm=(await c.query('INSERT INTO companies(name) VALUES($1) RETURNING id',[company.name])).rows[0];
        const logistics=(await c.query("INSERT INTO employees(name,kind) VALUES('Coordinación (ficticia)','logistics') RETURNING id")).rows[0];
        const technician=(await c.query("INSERT INTO employees(name,kind) VALUES('Técnico (ficticio)','idc') RETURNING id")).rows[0];
        await c.query("INSERT INTO employee_coverage(employee_id,state_name) VALUES($1,'Colima'),($1,'Jalisco')",[technician.id]);
        for(const [i,job] of jobs[company.sector].entries()) {
          const completed=i===2;
          const ticket=(await c.query(`INSERT INTO tickets(folio,company_id,client,project,site_id,access_folio,service_type,site_name,region,address,scope,logistics_owner,idc_owner,created_by,status,logistics_status,progress,agreed_amount,payment_status,scheduled_at,result,closed_by,closed_at,close_checklist)
            VALUES($1,$2,$3,$4,'',$5,$4,$6,'Colima','Domicilio ficticio — no visitar',$7,$8,$9,$10,$11,'ready',$12,$13,$14,NOW()+($15::int*INTERVAL '1 day'),$16,$17,CASE WHEN $18 THEN NOW() ELSE NULL END,$19::jsonb) RETURNING id`,[
            `DEMO-${String(i+1).padStart(3,'0')}`,firm.id,company.name,`${job} (ejemplo)`,`ENT-DEMO-${i+1}`,`Sitio ${i+1} (ficticio)`,
            'Simulación para evaluar el SaaS. Sin trabajos ni clientes reales.',logistics.id,technician.id,user.id,
            ['assigned','in_progress','completed'][i],[0,50,100][i],[1500,2500,3500][i],completed?'paid':'pending',i-1,
            completed?'Servicio simulado completado.':'',completed?user.id:null,completed,JSON.stringify(Array(6).fill(completed))])).rows[0];
          await c.query("INSERT INTO ticket_notes(ticket_id,author_id,note_type,body) VALUES($1,$2,'note',$3)",[ticket.id,user.id,'Ejemplo ficticio. Importes ilustrativos; no son cotizaciones de la empresa.']);
          await c.query("INSERT INTO ticket_events(ticket_id,actor_id,event_type,details) VALUES($1,$2,'ticket_created',$3::jsonb)",[ticket.id,user.id,JSON.stringify({demo:true})]);
        }
      }
      await c.query('COMMIT');
    } catch(error) {await c.query('ROLLBACK');throw error;} finally {c.release();}
  } finally {await pool.end();}
  return {...company,...access,url:`http://127.0.0.1:${company.port}`};
}

async function prepareAll() {
  const entries=[];
  for(const company of companies) {
    entries.push(await prepareCompany(company));
    console.log(`Demo preparada: ${company.name}`);
  }
  const text=['# Accesos privados a demos locales','',
    'Datos ficticios. Cada empresa tiene su propia base de datos y contraseña. No se ha enviado ningún correo.',
    'Los correos de contacto solo son referencias proporcionadas por el usuario, sin verificar. Los accesos usan direcciones sintéticas .test.',
    'Los giros son supuestos para la demostración y deben confirmarse con cada empresa.',
    'Ejecuta el comando indicado desde la carpeta del proyecto y después abre la URL. Ctrl+C detiene la demo.',
    'Estos enlaces funcionan únicamente en esta computadora mientras la demo esté encendida. No son enlaces públicos.',
    'Adjuntos remotos y notificaciones Realtime requieren configuración para una publicación posterior.','',
    ...entries.flatMap(e=>[`## ${e.name}`,'',`- Contacto: ${e.contactEmail||'Pendiente de verificar'}`,`- Abrir: ${e.url}`,`- Comando: npm run demo:empresa -- ${e.slug}`,`- Usuario: ${e.email}`,`- Contraseña: ${e.password}`,''])].join('\n');
  fs.writeFileSync(path.join(demoRoot,'ACCESOS.md'),text,{mode:0o600});
  console.log('Accesos privados: .local/company-demos/ACCESOS.md');
}

async function serve(slug) {
  const company=companies.find(c=>c.slug===slug);
  if(!company)throw new Error('Indica una empresa: '+companies.map(c=>c.slug).join(', '));
  await prepareCompany(company);
  // No heredar credenciales o conexiones remotas; dotenv no sobrescribe estas variables.
  Object.assign(process.env,{NODE_ENV:'development',DATABASE_URL:'',DATABASE_SCHEMA:'saas',SUPABASE_URL:'',SUPABASE_SERVICE_ROLE_KEY:'',PORT:String(company.port),WEB_ORIGIN:`http://127.0.0.1:${company.port}`});
  const pool=createLocalPool(path.join(demoRoot,company.slug,'db'));
  await pool.query('SET search_path TO saas');
  require.cache[require.resolve('../src/db')]={exports:{pool}};
  const app=require('../src/server');
  const escape=value=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // La banda está fuera de #app para permanecer visible al cambiar de vista.
  const html=fs.readFileSync(path.join(root,'public','index.html'),'utf8')
    .replace('<title>SaaS</title>',`<title>Demo — ${escape(company.name)}</title>`)
    .replace('<body>',`<body><aside style="padding:10px 16px;background:#312e81;color:white;text-align:center" role="note">Demo de ${escape(company.name)} · Datos ficticios · Solo pruebas</aside>`);
  app.locals.indexHtml=html;
  const server=app.listen(company.port,'127.0.0.1',()=>console.log(`Demo ${company.name}: http://127.0.0.1:${company.port}\nAcceso en .local/company-demos/ACCESOS.md`));
  server.on('error',async error=>{console.error(error.message);await pool.end();process.exitCode=1;});
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(async()=>{await pool.end();process.exit(0);}));
}

if(require.main===module) {
  const action=process.argv[2];
  (action==='prepare'?prepareAll():action==='serve'?serve(process.argv[3]):Promise.reject(new Error('Usa prepare o serve <empresa>.')))
    .catch(error=>{console.error(error.message);process.exitCode=1;});
}
module.exports={prepareCompany,prepareAll,serve,jobs};
