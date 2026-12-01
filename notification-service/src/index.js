const express = require('express')
const { init } = require('./db')

const app = express()
app.use(express.json())

init().then(() => {
  app.listen(3000, () => console.log('Notification Service listening on port 3000'))
})
