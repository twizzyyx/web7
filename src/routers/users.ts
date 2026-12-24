import { Router } from 'express'
import { User } from '../models/User.js'
import { ApiError, fields, text, email, objectId } from '../http.js'
import { Order } from '../models/Order.js'
import { hashPassword } from '../password.js'
import { requireAuth } from '../middlewares/auth.js'

export const users = Router()

users.post('/', async (req, res) => {
  fields(req.body, ['name', 'email', 'password'])
  const name = text(req.body.name)
  const address = email(req.body.email)
  const passwordHash = await hashPassword(req.body.password)
  const user = await User.create({ name, email: address, passwordHash })
  res.status(201).json({ _id: user._id, name, email: address })
})

users.use(requireAuth)
users.use('/:id', (req, res, next) => {
  if (objectId(req.params.id) !== res.locals.userId) throw new ApiError(403, 'Нет доступа к профилю')
  next()
})

users.get('/', async (_req, res) => {
  res.json(await User.find({ _id: res.locals.userId }))
})

users.get('/:id', async (req, res) => {
  const user = await User.findById(objectId(req.params.id))
  if (!user) throw new ApiError(404, 'Пользователь не найден')
  res.json(user)
})

users.patch('/:id', async (req, res) => {
  fields(req.body, ['name', 'email', 'password'])
  const user = await User.findById(objectId(req.params.id))
  if (!user) throw new ApiError(404, 'Пользователь не найден')
  if ('name' in req.body) user.name = text(req.body.name)
  if ('email' in req.body) user.email = email(req.body.email)
  if ('password' in req.body) user.passwordHash = await hashPassword(req.body.password)
  await user.save()
  res.json({ _id: user._id, name: user.name, email: user.email })
})

users.delete('/:id', async (req, res) => {
  const id = objectId(req.params.id)
  if (await Order.exists({ userId: id })) throw new ApiError(409, 'У пользователя есть заказы')
  const user = await User.findByIdAndDelete(id)
  if (!user) throw new ApiError(404, 'Пользователь не найден')
  res.sendStatus(204)
})
