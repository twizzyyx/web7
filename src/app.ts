import express from 'express'
import { errors } from './http.js'
import { logger } from './middlewares/logger.js'
import { users } from './routers/users.js'

const app = express()
app.disable('x-powered-by')
app.use(logger)
app.use(express.static('static'))
app.get('/about', (_req, res) => { res.redirect('/about.html') })
app.use(express.json({ limit: '64kb' }))
app.use('/users', users)
app.use((_req, res) => { res.status(404).json({ error: 'Маршрут не найден' }) })
app.use(errors)

const port = Number(process.env.PORT || 3000)
app.listen(port, '127.0.0.1', () => {
  console.log('http://127.0.0.1:' + port)
})
