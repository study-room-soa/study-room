const express = require('express')
const { pool } = require('./db')

const router = express.Router()

const isId = (value) => Number.isInteger(value) && value >= 1 && value <= 2147483647

router.get('/:userId', async (req, res) => {
  const userId = Number(req.params.userId)
  if (!isId(userId)) return res.status(400).json({ error: 'validation_failed' })
  if (userId !== req.userId) return res.status(403).json({ error: 'forbidden' })

  const { rows } = await pool.query(
    'SELECT user_id AS "userId", enabled FROM notification_preferences WHERE user_id = $1',
    [userId]
  )
  if (!rows.length) return res.status(404).json({ error: 'not_found' })
  res.json(rows[0])
})

router.post('/', async (req, res) => {
  const { userId, enabled } = req.body ?? {}
  if (!isId(userId) || typeof enabled !== 'boolean') {
    return res.status(400).json({ error: 'validation_failed' })
  }
  if (userId !== req.userId) return res.status(403).json({ error: 'forbidden' })

  const { rows } = await pool.query(
    'INSERT INTO notification_preferences (user_id, enabled) VALUES ($1, $2) ON CONFLICT (user_id) DO NOTHING RETURNING user_id AS "userId", enabled',
    [userId, enabled]
  )
  if (!rows.length) return res.status(409).json({ error: 'already_exists' })
  res.status(201).json(rows[0])
})

router.put('/:userId', async (req, res) => {
  const userId = Number(req.params.userId)
  const { enabled } = req.body ?? {}
  if (!isId(userId) || typeof enabled !== 'boolean') {
    return res.status(400).json({ error: 'validation_failed' })
  }
  if (userId !== req.userId) return res.status(403).json({ error: 'forbidden' })

  const { rows } = await pool.query(
    'UPDATE notification_preferences SET enabled = $2 WHERE user_id = $1 RETURNING user_id AS "userId", enabled',
    [userId, enabled]
  )
  if (!rows.length) return res.status(404).json({ error: 'not_found' })
  res.json(rows[0])
})

router.delete('/:userId', async (req, res) => {
  const userId = Number(req.params.userId)
  if (!isId(userId)) return res.status(400).json({ error: 'validation_failed' })
  if (userId !== req.userId) return res.status(403).json({ error: 'forbidden' })

  const { rowCount } = await pool.query('DELETE FROM notification_preferences WHERE user_id = $1', [userId])
  if (!rowCount) return res.status(404).json({ error: 'not_found' })
  res.status(204).end()
})

module.exports = router
