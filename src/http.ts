import type { ErrorRequestHandler } from 'express'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function fields(value: unknown, allowed: string[]) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ApiError(400, 'Нужен JSON-объект')
  }
  const keys = Object.keys(value)
  if (!keys.length || keys.some(key => !allowed.includes(key))) {
    throw new ApiError(400, 'Допустимые поля — ' + allowed.join(', '))
  }
}

export function text(value: unknown, max = 100) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new ApiError(400, 'Проверьте текстовое поле')
  }
  return value.trim()
}

export function email(value: unknown) {
  const address = text(value, 254).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
    throw new ApiError(400, 'Некорректная почта')
  }
  return address
}

export const errors: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) return res.status(err.status).json({ error: err.message })
  if (err.status === 413) return res.status(413).json({ error: 'Слишком большой запрос' })
  if (err.status === 400) return res.status(400).json({ error: 'Проверьте формат запроса' })
  if (err.code === 11000) return res.status(409).json({ error: 'Эта почта уже занята' })
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: 'Некорректные данные' })
  }
  res.status(500).json({ error: 'Ошибка сервера' })
}

export function objectId(value: unknown) {
  if (typeof value !== 'string' || !/^[a-f\d]{24}$/i.test(value)) {
    throw new ApiError(400, 'Некорректный идентификатор')
  }
  return value.toLowerCase()
}

export function positive(value: unknown, max: number) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > max) {
    throw new ApiError(400, 'Нужно целое число от 1 до ' + max)
  }
  return value
}
