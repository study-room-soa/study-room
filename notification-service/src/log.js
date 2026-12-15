const amqp = require('amqplib')

const { RABBITMQ_HOST, RABBITMQ_PORT, RABBITMQ_USER, RABBITMQ_PASSWORD, RABBITMQ_EXCHANGE, RABBITMQ_QUEUE } = process.env

async function publish(log) {
  const connection = await amqp.connect({
    hostname: RABBITMQ_HOST,
    port: Number(RABBITMQ_PORT),
    username: RABBITMQ_USER,
    password: RABBITMQ_PASSWORD
  })
  // without these listeners a dropped RabbitMQ connection would stop the service (the error is still logged by .catch)
  connection.on('error', () => {})

  try {
    const channel = await connection.createChannel()
    channel.on('error', () => {})
    await channel.assertExchange(RABBITMQ_EXCHANGE, 'fanout', { durable: true })
    await channel.assertQueue(RABBITMQ_QUEUE, { durable: true })
    await channel.bindQueue(RABBITMQ_QUEUE, RABBITMQ_EXCHANGE, '')
    channel.publish(RABBITMQ_EXCHANGE, '', Buffer.from(JSON.stringify(log)), {
      persistent: true,
      contentType: 'application/json'
    })
    await channel.close()
  } finally {
    await connection.close()
  }
}

// one log per request in the team format (same as room-service/app/middleware.py)
module.exports = (service) => (req, res, next) => {
  const correlationId = req.get('X-Correlation-ID') || crypto.randomUUID()
  const url = req.path
  req.correlationId = correlationId
  res.set('X-Correlation-ID', correlationId)

  res.on('finish', () => {
    const status = res.statusCode
    publish({
      timestamp: new Date().toISOString().replace('Z', '000+00:00'), // same format as Room, Booking and User
      level: status >= 500 ? 'ERROR' : status >= 400 ? 'WARN' : 'INFO',
      url,
      correlationId,
      service,
      message: `${req.method} - HTTP ${status}`
    }).catch((err) => console.error('Failed to publish log:', err.message))
  })

  next()
}
