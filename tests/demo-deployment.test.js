const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const companies=require('../scripts/demo-companies');
const {demoSchema,schemaSql,edgeFiles}=require('../scripts/demo-deployment');
const createAuth=require('../src/session-auth');
const {createLocalPool}=require('../src/local-pool');
const {seedSql}=require('../scripts/publish-company-demos');

test('published demo links select only registered company APIs and invalid links fail closed',()=>{
  const run=search=>{
    const document={title:'SaaS',body:{prepend(node){this.banner=node;}},createElement(){return {style:{},setAttribute(){}};}};
    const window={SAAS_CONFIG:{apiBase:'production'}};
    const context={window,document,location:{search},URLSearchParams};
    vm.runInNewContext(fs.readFileSync('public/demo-catalog.js','utf8'),context);
    vm.runInNewContext(fs.readFileSync('public/demo-context.js','utf8'),context);
    return {window,document};
  };
  assert.equal(run('').window.SAAS_CONFIG.apiBase,'production');
  for(const c of companies){
    const result=run('?demo='+c.slug);
    assert.equal(result.window.SAAS_CONFIG.apiBase,'https://qgfnfpxjenjzmmdctqtp.supabase.co/functions/v1/demo-'+c.slug);
    assert.ok(result.document.body.banner.textContent.includes(c.name));
  }
  for(const slug of ['__proto__','constructor','no-existe','https://evil.example'])assert.equal(run('?demo='+slug).window.SAAS_CONFIG.apiBase,'/demo-inexistente');
});

test('each deployed API fixes its schema, storage, realtime topic and cookie independently',()=>{
  const cookies=new Set(),schemas=new Set();
  for(const company of companies){
    const schema=demoSchema(company),files=edgeFiles(company);
    const entry=files.find(f=>f.name==='index.ts').content;
    assert.ok(entry.includes(`connection:{search_path:'${schema}'}`));
    assert.ok(!entry.includes("Deno.env.get('DATABASE_SCHEMA')"));
    assert.ok(entry.includes(`bucket:'demo-${company.slug}-evidence'`));
    assert.ok(entry.includes(`'${schema}:notifications:'`));
    assert.ok(entry.includes(`cookieScope:'${schema}'`));
    const sql=schemaSql(company);
    assert.ok(sql.includes(`SET LOCAL search_path TO "${schema}"`));
    assert.ok(sql.includes(`'${schema}:notifications:'`));
    assert.ok(sql.includes(`REVOKE ALL ON SCHEMA "${schema}" FROM PUBLIC,anon,authenticated`));
    const auth=createAuth({cookieScope:schema});
    cookies.add(auth.cookie('test').split('=')[0]);schemas.add(schema);
  }
  assert.equal(cookies.size,20);assert.equal(schemas.size,20);
  assert.throws(()=>createAuth({cookieScope:'../saas'}));
});

test('published seed is idempotent and leaves browser roles outside the private schema',async()=>{
  const pool=createLocalPool();
  try{
    await pool.initialize('CREATE ROLE anon; CREATE ROLE authenticated;');
    const c=companies[0],schema=demoSchema(c);
    await pool.initialize(schemaSql(c));
    const seed=await seedSql(c,{email:'demo@nibble-internet.test',password:'local-test-only-credential'});
    await pool.initialize(seed);await pool.initialize(seed);
    const counts=(await pool.query(`SELECT (SELECT count(*)::int FROM "${schema}".users) AS users,(SELECT count(*)::int FROM "${schema}".tickets) AS tickets,has_schema_privilege('anon','${schema}','USAGE') AS anon_access`)).rows[0];
    assert.deepEqual(counts,{users:1,tickets:3,anon_access:false});
    assert.equal((await pool.query(`SELECT progress FROM "${schema}".tickets WHERE status='completed'`)).rows[0].progress,100);
  }finally{await pool.end();}
});
