import { Router } from 'express'
import { Product } from '../models/Product.js'
import { Order } from '../models/Order.js'
import { ApiError, fields, text, objectId, positive } from '../http.js'
import { requireAuth } from '../middlewares/auth.js'

export const products = Router()

products.get('/', async (_req, res) => {
  res.json(await Product.find())
})

products.get('/:id', async (req, res) => {
  const product = await Product.findById(objectId(req.params.id))
  if (!product) throw new ApiError(404, 'Товар не найден')
  res.json(product)
})

products.use(requireAuth)

products.post('/', async (req, res) => {
  fields(req.body, ['name', 'price'])
  const name = text(req.body.name)
  const price = positive(req.body.price, 10000000)
  res.status(201).json(await Product.create({ name, price }))
})

products.patch('/:id', async (req, res) => {
  fields(req.body, ['name', 'price'])
  const product = await Product.findById(objectId(req.params.id))
  if (!product) throw new ApiError(404, 'Товар не найден')
  if ('name' in req.body) product.name = text(req.body.name)
  if ('price' in req.body) product.price = positive(req.body.price, 10000000)
  res.json(await product.save())
})

products.delete('/:id', async (req, res) => {
  const id = objectId(req.params.id)
  if (await Order.exists({ productId: id })) throw new ApiError(409, 'Товар есть в заказах')
  if (!await Product.findByIdAndDelete(id)) throw new ApiError(404, 'Товар не найден')
  res.sendStatus(204)
})
