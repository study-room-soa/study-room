const express = require('express')

const app = express()
app.use(express.json())

app.listen(3000, () => console.log('Notification Service listening on port 3000'))
