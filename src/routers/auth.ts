import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { User } from '../models/User.js'
import { ApiError, email, fields } from '../http.js'
import { password } from '../password.js'
import { issueToken } from '../middlewares/auth.js'

export const auth = Router()

auth.post('/login', async (req, res) => {
  fields(req.body, ['email', 'password'])
  const address = email(req.body.email)
  const value = password(req.body.password)
  const user = await User.findOne({ email: address }).select('+passwordHash')
  if (!user?.passwordHash || !await bcrypt.compare(value, user.passwordHash)) {
    throw new ApiError(401, 'Неверная почта или пароль')
  }
  const profile = { _id: user._id, name: user.name, email: user.email }
  res.set('Cache-Control', 'no-store')
  res.json({ user: profile, token: issueToken(user.id) })
})
