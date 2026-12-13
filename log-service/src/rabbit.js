const amqp = require('amqplib')

const EXCHANGE = process.env.RABBITMQ_EXCHANGE
const QUEUE = process.env.RABBITMQ_QUEUE
const FIELDS = ['timestamp', 'level', 'url', 'correlationId', 'service', 'message']

function parseLog(msg) {
  try {
    const log = JSON.parse(msg.content.toString())
    const valid = FIELDS.every((field) => typeof log[field] === 'string')
      && !Number.isNaN(Date.parse(log.timestamp))
    return valid ? log : null
  } catch {
    return null
  }
}

async function transferLogs(saveLog) {
  const connection = await amqp.connect({
    hostname: process.env.RABBITMQ_HOST,
    port: Number(process.env.RABBITMQ_PORT),
    username: process.env.RABBITMQ_USER,
    password: process.env.RABBITMQ_PASSWORD
  })

  try {
    const channel = await connection.createChannel()
    await channel.assertExchange(EXCHANGE, 'fanout', { durable: true })
    await channel.assertQueue(QUEUE, { durable: true })
    await channel.bindQueue(QUEUE, EXCHANGE, '')

    let saved = 0
    let skipped = 0
    let msg

    while ((msg = await channel.get(QUEUE)) !== false) {
      const log = parseLog(msg)
      if (!log) {
        channel.nack(msg, false, false)
        skipped++
        continue
      }

      try {
        await saveLog(log)
      } catch (err) {
        channel.nack(msg, false, true)
        throw err
      }

      channel.ack(msg)
      saved++
    }

    await channel.close()
    return { saved, skipped }
  } finally {
    await connection.close()
  }
}

module.exports = { transferLogs }
