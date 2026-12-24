import express from 'express'
import { errors } from './http.js'
import { logger } from './middlewares/logger.js'
import { users } from './routers/users.js'
import { connectDB } from './database.js'
import { products } from './routers/products.js'
import { orders } from './routers/orders.js'
import swaggerUi from 'swagger-ui-express'
import { openapi } from './swagger.js'
import { auth } from './routers/auth.js'

const app = express()
app.disable('x-powered-by')
app.use(logger)
app.use(express.static('static'))
app.get('/about', (_req, res) => { res.redirect('/about.html') })
app.use(express.json({ limit: '64kb' }))
app.use('/users', users)
app.use('/products', products)
app.use('/orders', orders)
app.get('/openapi.json', (_req, res) => { res.json(openapi) })
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi))
app.use('/auth', auth)
app.use((_req, res) => { res.status(404).json({ error: 'Маршрут не найден' }) })
app.use(errors)

try {
  await connectDB()
} catch {
  console.error('Нет подключения к MongoDB. Проверьте MONGODB_URI или запустите npm run demo.')
  process.exit(1)
}

const port = Number(process.env.PORT || 3000)
app.listen(port, '127.0.0.1', () => {
  console.log('http://127.0.0.1:' + port + '/api-docs/')
})
