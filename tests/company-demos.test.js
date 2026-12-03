const { test }=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const crypto=require('node:crypto');
const bcrypt=require('bcryptjs');
const companies=require('../scripts/demo-companies');
const {prepareCompany}=require('../scripts/company-demos');
const {createLocalPool}=require('../src/local-pool');
const createAuth=require('../src/session-auth');

test('independent company demos reject foreign credentials and sessions and preserve edits on preparation',async()=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'saas-company-demos-'));
  const pools=[];
  try {
    const first=await prepareCompany(companies[0],dir);
    const second=await prepareCompany(companies[3],dir);
    assert.notEqual(first.password,second.password);
    assert.equal(second.contactEmail,null);
    async function open(company) {
      const pool=createLocalPool(path.join(dir,company.slug,'db'));
      pools.push(pool);
      await pool.query('SET search_path TO saas');
      return pool;
    }
    const a=await open(first),b=await open(second);
    assert.deepEqual((await a.query('SELECT name FROM companies')).rows,[{name:first.name}]);
    assert.deepEqual((await b.query('SELECT name FROM companies')).rows,[{name:second.name}]);
    assert.equal((await b.query('SELECT id FROM users WHERE email=$1',[first.email])).rows.length,0);
    const user=(await a.query('SELECT * FROM users')).rows[0];
    assert.ok(await bcrypt.compare(first.password,user.password_hash));
    assert.equal(await bcrypt.compare(second.password,user.password_hash),false);
    const auth=pool=>createAuth({pool,randomUUID:crypto.randomUUID,digest:async s=>crypto.createHash('sha256').update(s).digest('hex'),secureCookies:false});
    const token=await auth(a).issue(user);
    const request={headers:{authorization:'Bearer '+token}};
    assert.equal((await auth(a).authenticate(request)).email,first.email);
    assert.equal(await auth(b).authenticate(request),null);
    assert.equal((await a.query('SELECT id FROM tickets')).rows.length,3);
    await a.query("UPDATE tickets SET technical_notes='Cambio conservado' WHERE folio='DEMO-001'");
    for(const pool of pools.splice(0))await pool.end();
    const repeated=await prepareCompany(companies[0],dir);
    assert.equal(repeated.password,first.password);
    const reopened=await open(first);
    assert.equal((await reopened.query('SELECT id FROM tickets')).rows.length,3);
    assert.equal((await reopened.query("SELECT technical_notes FROM tickets WHERE folio='DEMO-001'")).rows[0].technical_notes,'Cambio conservado');
    assert.equal((await reopened.query('SELECT id FROM users')).rows.length,1);
  } finally {
    for(const pool of pools)await pool.end();
    await fs.rm(dir,{recursive:true,force:true});
  }
});
