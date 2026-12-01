const express = require('express')
const { pool } = require('./db')

const router = express.Router()

const isId = (value) => Number.isInteger(value) && value >= 1 && value <= 2147483647
const COLUMNS = 'id, room_id AS "roomId", user_id AS "userId", description, resolved, created_at AS "createdAt"'

router.post('/', async (req, res) => {
  const { userId, roomId, description } = req.body ?? {}
  if (!isId(userId) || !isId(roomId) || typeof description !== 'string' || !description.trim()) {
    return res.status(400).json({ error: 'validation_failed' })
  }
  if (userId !== req.userId) return res.status(403).json({ error: 'forbidden' })

  const { rows } = await pool.query(
    `INSERT INTO issue_reports (user_id, room_id, description) VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
    [userId, roomId, description]
  )
  res.status(201).json(rows[0])
})

router.put('/:id/resolve', async (req, res) => {
  const id = Number(req.params.id)
  if (!isId(id)) return res.status(400).json({ error: 'validation_failed' })

  const { rows } = await pool.query(
    `UPDATE issue_reports SET resolved = true WHERE id = $1 RETURNING ${COLUMNS}`,
    [id]
  )
  if (!rows.length) return res.status(404).json({ error: 'not_found' })
  res.json(rows[0])
})

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (!isId(id)) return res.status(400).json({ error: 'validation_failed' })

  const { rowCount } = await pool.query('DELETE FROM issue_reports WHERE id = $1 AND user_id = $2', [id, req.userId])
  if (!rowCount) return res.status(404).json({ error: 'not_found' })
  res.status(204).end()
})

module.exports = router
