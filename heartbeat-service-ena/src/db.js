const { Pool } = require('pg')

const HISTORY_LIMIT = 100

const pool = new Pool({ connectionString: process.env.HEARTBEAT_DATABASE_URL_ENA })

// Neon zapre neaktivne povezave; brez tega bi napaka ustavila storitev.
pool.on('error', (err) => console.error('Database connection lost:', err.message))

function init() {
  return pool.query(`
    CREATE TABLE IF NOT EXISTS heartbeats (
      id SERIAL PRIMARY KEY,
      service_name TEXT NOT NULL,
      status TEXT NOT NULL,
      response_time_ms INTEGER,
      timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS heartbeats_service_id ON heartbeats (service_name, id DESC);
  `)
}

const COLUMNS = `id, service_name AS "imeStoritve", status,
  response_time_ms AS "odzivniCasMs", timestamp`

async function saveHeartbeat({ imeStoritve, status, odzivniCasMs }) {
  const { rows } = await pool.query(
    `INSERT INTO heartbeats (service_name, status, response_time_ms)
     VALUES ($1, $2, $3)
     RETURNING ${COLUMNS}`,
    [imeStoritve, status, odzivniCasMs ?? null]
  )
  return rows[0]
}

async function getHistory(name, limit = HISTORY_LIMIT) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM heartbeats WHERE service_name = $1 ORDER BY id DESC LIMIT $2`,
    [name, limit]
  )
  return rows
}

async function getLastHeartbeat(name) {
  const [last] = await getHistory(name, 1)
  return last
}

module.exports = { init, saveHeartbeat, getHistory, getLastHeartbeat }
