const express = require('express')
const swaggerUi = require('swagger-ui-express')
const db = require('./db')
const { transferLogs } = require('./rabbit')
const { startHeartbeats } = require('./heartbeat')
const openapi = require('./openapi.json')

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/
const DAY_MS = 24 * 60 * 60 * 1000

const app = express()

app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi))

app.post('/logs', async (req, res) => {
  const result = await transferLogs(db.saveLog)
  res.json(result)
})

app.get('/logs/:dateFrom/:dateTo', async (req, res) => {
  const from = new Date(req.params.dateFrom)
  const to = new Date(req.params.dateTo)

  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from > to) {
    return res.status(400).json({ error: 'invalid_date_range' })
  }

  const toExclusive = new Date(to.getTime() + (DATE_ONLY.test(req.params.dateTo) ? DAY_MS : 1))
  res.json(await db.getLogs(from, toExclusive))
})

app.delete('/logs', async (req, res) => {
  const deleted = await db.deleteLogs()
  res.json({ deleted })
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'internal_error' })
})

db.init().then(() => {
  app.listen(3000, () => {
    console.log('Log Service listening on port 3000')
    startHeartbeats()
  })
})
