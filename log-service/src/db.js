const { Pool } = require('pg')

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

function init() {
  return pool.query(`
    CREATE TABLE IF NOT EXISTS logs (
      id SERIAL PRIMARY KEY,
      timestamp TIMESTAMPTZ NOT NULL,
      level TEXT NOT NULL,
      url TEXT NOT NULL,
      correlation_id TEXT NOT NULL,
      service TEXT NOT NULL,
      message TEXT NOT NULL
    )
  `)
}

function saveLog(log) {
  return pool.query(
    `INSERT INTO logs (timestamp, level, url, correlation_id, service, message)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [log.timestamp, log.level, log.url, log.correlationId, log.service, log.message]
  )
}

async function getLogs(from, to) {
  const { rows } = await pool.query(
    `SELECT id, timestamp, level, url, correlation_id AS "correlationId", service, message
     FROM logs
     WHERE timestamp >= $1 AND timestamp < $2
     ORDER BY timestamp, id`,
    [from, to]
  )
  return rows
}

async function deleteLogs() {
  const { rowCount } = await pool.query('DELETE FROM logs')
  return rowCount
}

module.exports = { init, saveLog, getLogs, deleteLogs }
