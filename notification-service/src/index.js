const express = require('express')
const { pool, init } = require('./db')
const auth = require('./auth')
const notifications = require('./notifications')
const preferences = require('./preferences')
const openapi = require('./openapi.json')
const log = require('./log')

const app = express()
app.use(log('notification-service'))
app.use(express.json())

app.use('/notifications', auth, notifications)
app.use('/preferences', auth, preferences)

app.get('/openapi.json', (req, res) => res.json(openapi))

// Express recognises an error handler by its 4 arguments, so next must stay
app.use((err, req, res, next) => {
  if (err.status < 500) return res.status(400).json({ error: 'validation_failed' })
  console.error(err)
  res.status(500).json({ error: 'internal_error' })
})

init().then(() => {
  const server = app.listen(3000, () => console.log('Notification Service listening on port 3000'))
  process.on('SIGTERM', () => server.close(() => pool.end()))
})
