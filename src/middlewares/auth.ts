import type { RequestHandler } from 'express'
import { randomBytes } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'

const secret = process.env.JWT_SECRET || randomBytes(32).toString('hex')
if (Buffer.byteLength(secret) < 32) throw new Error('JWT_SECRET должен быть не короче 32 байт')

export function issueToken(id: string) {
  return jwt.sign({}, secret, { subject: id, expiresIn: '1h', algorithm: 'HS256' })
}

export const requireAuth: RequestHandler = async (req, res, next) => {
  const match = req.get('Authorization')?.match(/^Bearer (\S+)$/i)
  let id: string | undefined
  if (match) {
    try {
      const payload = jwt.verify(match[1], secret, { algorithms: ['HS256'] })
      if (typeof payload !== 'string' && typeof payload.exp === 'number') id = payload.sub
    } catch {
      id = undefined
    }
  }
  if (!id || !/^[a-f\d]{24}$/i.test(id) || !await User.exists({ _id: id })) {
    res.set('WWW-Authenticate', 'Bearer')
    res.status(401).json({ error: 'Войдите и передайте действующий токен' })
    return
  }
  res.locals.userId = id
  next()
}
