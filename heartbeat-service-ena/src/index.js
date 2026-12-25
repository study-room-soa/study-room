const express = require('express')
const swaggerUi = require('swagger-ui-express')
const db = require('./db')
const openapi = require('./openapi.json')

const PORT = process.env.PORT || 3000
const HEARTBEAT_TIMEOUT_MS = 90 * 1000
const MAX_RESPONSE_TIME_MS = 2147483647
const STATUSES = ['UP', 'DOWN']
const SERVICES = [
  'room-service',
  'booking-service',
  'user-service',
  'review-service',
  'notification-service',
  'log-service',
]

const app = express()

app.use(express.json())
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi))

async function getServiceStatus(name) {
  const last = await db.getLastHeartbeat(name)
  const expired = !last || Date.now() - last.timestamp.getTime() > HEARTBEAT_TIMEOUT_MS

  return {
    imeStoritve: name,
    status: expired ? 'DOWN' : last.status,
    zadnjiHeartbeat: last?.timestamp ?? null,
    odzivniCasMs: last?.odzivniCasMs ?? null,
  }
}

function requireKnownService(req, res, next) {
  if (!SERVICES.includes(req.params.name)) {
    return res.status(404).json({ error: 'service_not_found' })
  }
  next()
}

function isValidResponseTime(value) {
  return value == null || (Number.isInteger(value) && value >= 0 && value <= MAX_RESPONSE_TIME_MS)
}

app.post('/heartbeats', async (req, res) => {
  const { imeStoritve, status, odzivniCasMs } = req.body ?? {}

  if (!SERVICES.includes(imeStoritve)) {
    return res.status(400).json({ error: 'unknown_service' })
  }
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ error: 'invalid_status' })
  }
  if (!isValidResponseTime(odzivniCasMs)) {
    return res.status(400).json({ error: 'invalid_response_time' })
  }

  res.status(201).json(await db.saveHeartbeat({ imeStoritve, status, odzivniCasMs }))
})

app.get('/services', async (req, res) => {
  res.json(await Promise.all(SERVICES.map(getServiceStatus)))
})

app.get('/services/:name', requireKnownService, async (req, res) => {
  res.json(await getServiceStatus(req.params.name))
})

app.get('/services/:name/history', requireKnownService, async (req, res) => {
  res.json(await db.getHistory(req.params.name))
})

app.use((err, req, res, next) => {
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'invalid_request' })
  }
  console.error(err)
  res.status(500).json({ error: 'internal_error' })
})

db.init()
  .then(() => {
    app.listen(PORT, () => console.log(`Heartbeat Service listening on port ${PORT}`))
  })
  .catch((err) => {
    console.error('Database initialization failed:', err.message)
    process.exit(1)
  })
