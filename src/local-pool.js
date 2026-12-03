const { PGlite } = require('@electric-sql/pglite');

// PGlite tiene una sola conexión: reservarla evita que una solicitud entre
// accidentalmente en la transacción de otra durante el desarrollo local.
function createLocalPool(dataDir) {
  const db = new PGlite(dataDir);
  let tail = Promise.resolve();
  async function connect() {
    const previous = tail;
    let unlock;
    tail = new Promise(resolve => { unlock = resolve; });
    await previous;
    let released = false;
    return {
      async query(text, params = []) {
        if (released) throw new Error('Conexión local liberada.');
        const result = await db.query(text, params);
        return { ...result, rowCount: result.affectedRows ?? result.rows.length };
      },
      release() { if (!released) { released = true; unlock(); } }
    };
  }
  return {
    connect,
    async query(text, params) {
      const client = await connect();
      try { return await client.query(text, params); }
      finally { client.release(); }
    },
    async end() { await tail; await db.close(); },
    async initialize(bundle) { await db.exec(bundle); }
  };
}

module.exports = { createLocalPool };
