const express = require('express')
const { pool } = require('./db')

const router = express.Router()

const isId = (value) => Number.isInteger(value) && value >= 1 && value <= 2147483647

router.get('/', async (req, res) => {
  const userId = Number(req.query.userId)
  if (!isId(userId)) return res.status(400).json({ error: 'validation_failed' })
  if (userId !== req.userId) return res.status(403).json({ error: 'forbidden' })

  const { rows } = await pool.query(
    'SELECT id, user_id AS "userId", message, read, created_at AS "createdAt" FROM notifications WHERE user_id = $1 ORDER BY created_at DESC, id DESC',
    [userId]
  )
  res.json(rows)
})

router.post('/', async (req, res) => {
  const { userId, message } = req.body ?? {}
  if (!isId(userId) || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'validation_failed' })
  }
  if (userId !== req.userId) return res.status(403).json({ error: 'forbidden' })

  const { rows: [preference] } = await pool.query(
    'SELECT enabled FROM notification_preferences WHERE user_id = $1',
    [userId]
  )
  if (preference && !preference.enabled) return res.status(204).end()

  // user's name for the text (call 6 to User Service), 2 s so Booking's 5 s timeout still covers the insert
  const user = await fetch(`${process.env.USER_SERVICE_URL}/users/${userId}`, {
    headers: { authorization: req.headers.authorization, 'x-correlation-id': req.correlationId },
    signal: AbortSignal.timeout(2000)
  }).then((r) => (r.ok ? r.json() : null)).catch(() => null)

  const { rows } = await pool.query(
    'INSERT INTO notifications (user_id, message) VALUES ($1, $2) RETURNING id, user_id AS "userId", message, read, created_at AS "createdAt"',
    [userId, user ? `Hi ${user.name}! ${message}` : message]
  )
  res.status(201).json(rows[0])
})

router.put('/:id/read', async (req, res) => {
  const id = Number(req.params.id)
  if (!isId(id)) return res.status(400).json({ error: 'validation_failed' })

  const { rows } = await pool.query(
    'UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2 RETURNING id, user_id AS "userId", message, read, created_at AS "createdAt"',
    [id, req.userId]
  )
  if (!rows.length) return res.status(404).json({ error: 'not_found' })
  res.json(rows[0])
})

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (!isId(id)) return res.status(400).json({ error: 'validation_failed' })

  const { rowCount } = await pool.query('DELETE FROM notifications WHERE id = $1 AND user_id = $2', [id, req.userId])
  if (!rowCount) return res.status(404).json({ error: 'not_found' })
  res.status(204).end()
})

module.exports = router
