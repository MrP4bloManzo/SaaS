const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const { createLocalPool } = require('../src/local-pool');
const { schemaBundle } = require('../src/database-schema');

async function main() {
  const root = path.resolve(__dirname, '..');
  const local = path.join(root, '.local');
  fs.mkdirSync(local, { recursive: true });
  // No cargar .env ni permitir que el entorno heredado conecte a producción.
  process.env.NODE_ENV = 'development';
  process.env.DATABASE_SCHEMA = 'fieldconnect_saas';
  process.env.SUPABASE_URL = '';
  process.env.SUPABASE_SERVICE_ROLE_KEY = '';
  process.env.PORT = process.env.SAAS_PORT || '3100';
  process.env.WEB_ORIGIN = 'http://localhost:' + process.env.PORT;
  const pool = createLocalPool(path.join(local, 'saas-db'));
  require.cache[require.resolve('../src/db')] = { exports: { pool } };
  await pool.initialize(schemaBundle('fieldconnect_saas'));
  await pool.query('SET search_path TO fieldconnect_saas');
  const email = 'directivo@fieldconnect-saas.local';
  const exists = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
  if (!exists.rows.length) {
    const password = crypto.randomBytes(18).toString('base64url');
    await pool.query("INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,'director')", ['Directivo SaaS local', email, await bcrypt.hash(password, 12)]);
    fs.writeFileSync(path.join(local, 'ACCESOS-SAAS.txt'), `Solo desarrollo local\nCorreo: ${email}\nContraseña: ${password}\n`, { mode: 0o600 });
  }
  const app = require('../src/server');
  const server = app.listen(Number(process.env.PORT), '127.0.0.1', () => {
    console.log(`FieldConnect SaaS local: http://127.0.0.1:${process.env.PORT}`);
    console.log('Acceso de desarrollo: .local/ACCESOS-SAAS.txt');
    console.log('Datos independientes en .local/saas-db. Sin Storage ni Realtime remotos.');
  });
  server.on('error', async error => { console.error(error.message); await pool.end(); process.exitCode = 1; });
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close(async () => { await pool.end(); process.exit(0); }));
}

main().catch(error => { console.error(error); process.exit(1); });
