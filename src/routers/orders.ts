import { Router } from 'express'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { User } from '../models/User.js'
import { ApiError, fields, objectId, positive } from '../http.js'

export const orders = Router()

orders.get('/', async (_req, res) => {
  res.json(await Order.find())
})

orders.get('/:id', async (req, res) => {
  const order = await Order.findOne({ _id: objectId(req.params.id) })
  if (!order) throw new ApiError(404, 'Заказ не найден')
  res.json(order)
})

orders.post('/', async (req, res) => {
  fields(req.body, ['userId', 'productId', 'quantity'])
  const userId = objectId(req.body.userId)
  const productId = objectId(req.body.productId)
  const quantity = positive(req.body.quantity, 1000)
  if (!await User.exists({ _id: userId })) throw new ApiError(404, 'Пользователь не найден')
  const product = await Product.findById(productId)
  if (!product) throw new ApiError(404, 'Товар не найден')
  const unitPrice = product.price
  const order = await Order.create({ userId, productId, quantity, unitPrice, total: unitPrice * quantity })
  res.status(201).json(order)
})

orders.patch('/:id', async (req, res) => {
  fields(req.body, ['productId', 'quantity'])
  const order = await Order.findOne({ _id: objectId(req.params.id) })
  if (!order) throw new ApiError(404, 'Заказ не найден')
  if ('productId' in req.body) {
    const product = await Product.findById(objectId(req.body.productId))
    if (!product) throw new ApiError(404, 'Товар не найден')
    if (!order.productId.equals(product._id)) order.unitPrice = product.price
    order.productId = product._id
  }
  if ('quantity' in req.body) order.quantity = positive(req.body.quantity, 1000)
  order.total = order.unitPrice * order.quantity
  res.json(await order.save())
})

orders.delete('/:id', async (req, res) => {
  const order = await Order.findOneAndDelete({ _id: objectId(req.params.id) })
  if (!order) throw new ApiError(404, 'Заказ не найден')
  res.sendStatus(204)
})
