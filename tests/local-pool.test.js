const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createLocalPool } = require('../src/local-pool');

test('local requests cannot enter another requests transaction', async () => {
  const pool = createLocalPool();
  try {
    await pool.query('CREATE TABLE sample(id int)');
    const client = await pool.connect();
    await client.query('BEGIN');
    await client.query('INSERT INTO sample VALUES (1)');
    const outside = pool.query('INSERT INTO sample VALUES (2)');
    await client.query('ROLLBACK');
    client.release();
    client.release();
    await outside;
    assert.deepEqual((await pool.query('SELECT id FROM sample')).rows, [{ id: 2 }]);
    await assert.rejects(client.query('SELECT 1'), /liberada/);
    await assert.rejects(pool.query('SELECT * FROM nonexistent'));
    assert.equal((await pool.query('SELECT 1 AS n')).rows[0].n, 1);
  } finally { await pool.end(); }
});
