const express = require('express')
const { pool } = require('./db')

const router = express.Router()

const isId = (value) => Number.isInteger(value) && value >= 1 && value <= 2147483647
const isRating = (value) => Number.isInteger(value) && value >= 1 && value <= 5
const COLUMNS = 'id, room_id AS "roomId", user_id AS "userId", rating, comment, created_at AS "createdAt"'

router.get('/', async (req, res) => {
  const roomId = Number(req.query.roomId)
  if (!isId(roomId)) return res.status(400).json({ error: 'validation_failed' })

  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM reviews WHERE room_id = $1 ORDER BY created_at DESC, id DESC`,
    [roomId]
  )
  res.json(rows)
})

router.get('/rating/:roomId', async (req, res) => {
  const roomId = Number(req.params.roomId)
  if (!isId(roomId)) return res.status(400).json({ error: 'validation_failed' })

  const { rows } = await pool.query(
    'SELECT AVG(rating)::float AS "averageRating", COUNT(*)::int AS count FROM reviews WHERE room_id = $1',
    [roomId]
  )
  res.json({ roomId, ...rows[0] })
})

router.post('/', async (req, res) => {
  const { userId, roomId, rating, comment } = req.body ?? {}
  if (!isId(userId) || !isId(roomId) || !isRating(rating) || typeof comment !== 'string') {
    return res.status(400).json({ error: 'validation_failed' })
  }
  if (userId !== req.userId) return res.status(403).json({ error: 'forbidden' })

  // only a user with a booking for this room may review it (call 5 to Booking Service)
  const bookings = await fetch(`${process.env.BOOKING_SERVICE_URL}/bookings?userId=${userId}&roomId=${roomId}`, {
    headers: { authorization: req.headers.authorization, 'x-correlation-id': req.correlationId },
    signal: AbortSignal.timeout(5000)
  }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
  if (!bookings) return res.status(502).json({ error: 'booking_service_unavailable' })
  if (!bookings.some((b) => b.status !== 'cancelled')) return res.status(403).json({ error: 'forbidden' })

  const { rows } = await pool.query(
    `INSERT INTO reviews (user_id, room_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
    [userId, roomId, rating, comment]
  )
  res.status(201).json(rows[0])
})

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { rating, comment } = req.body ?? {}
  if (!isId(id) || !isRating(rating) || typeof comment !== 'string') {
    return res.status(400).json({ error: 'validation_failed' })
  }

  const { rows } = await pool.query(
    `UPDATE reviews SET rating = $2, comment = $3 WHERE id = $1 AND user_id = $4 RETURNING ${COLUMNS}`,
    [id, rating, comment, req.userId]
  )
  if (!rows.length) return res.status(404).json({ error: 'not_found' })
  res.json(rows[0])
})

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (!isId(id)) return res.status(400).json({ error: 'validation_failed' })

  const { rowCount } = await pool.query('DELETE FROM reviews WHERE id = $1 AND user_id = $2', [id, req.userId])
  if (!rowCount) return res.status(404).json({ error: 'not_found' })
  res.status(204).end()
})

module.exports = router
