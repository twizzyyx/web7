import bcrypt from 'bcryptjs'
import { ApiError } from './http.js'

export function password(value: unknown) {
  if (typeof value !== 'string' || value.length < 8 || Buffer.byteLength(value) > 72) {
    throw new ApiError(400, 'Пароль должен содержать минимум 8 символов и занимать до 72 байт')
  }
  return value
}

export function hashPassword(value: unknown) {
  return bcrypt.hash(password(value), 12)
}
