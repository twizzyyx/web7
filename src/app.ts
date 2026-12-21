import express from 'express'
import { errors, ApiError, fields, text, email } from './http.js'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '64kb' }))
app.get('/', (_req, res) => { res.json({ users: '/users' }) })

type User = { id: string, name: string, email: string }
const file = 'data/users.json'

function readUsers(): User[] {
  return JSON.parse(readFileSync(file, 'utf8'))
}

function saveUsers(users: User[]) {
  writeFileSync(file + '.tmp', JSON.stringify(users, null, 2))
  renameSync(file + '.tmp', file)
}

app.get('/users', (_req, res) => {
  res.json(readUsers())
})

app.get('/users/:id', (req, res) => {
  const user = readUsers().find(item => item.id === req.params.id)
  if (!user) throw new ApiError(404, 'Пользователь не найден')
  res.json(user)
})

app.post('/users', (req, res) => {
  fields(req.body, ['name', 'email'])
  const users = readUsers()
  const user = { id: randomUUID(), name: text(req.body.name), email: email(req.body.email) }
  if (users.some(item => item.email === user.email)) {
    throw new ApiError(409, 'Эта почта уже занята')
  }
  users.push(user)
  saveUsers(users)
  res.status(201).json(user)
})

app.patch('/users/:id', (req, res) => {
  fields(req.body, ['name', 'email'])
  const users = readUsers()
  const user = users.find(item => item.id === req.params.id)
  if (!user) throw new ApiError(404, 'Пользователь не найден')
  if ('name' in req.body) user.name = text(req.body.name)
  if ('email' in req.body) user.email = email(req.body.email)
  if (users.some(item => item.id !== user.id && item.email === user.email)) {
    throw new ApiError(409, 'Эта почта уже занята')
  }
  saveUsers(users)
  res.json(user)
})

app.delete('/users/:id', (req, res) => {
  const users = readUsers()
  const index = users.findIndex(item => item.id === req.params.id)
  if (index === -1) throw new ApiError(404, 'Пользователь не найден')
  users.splice(index, 1)
  saveUsers(users)
  res.sendStatus(204)
})

app.use((_req, res) => { res.status(404).json({ error: 'Маршрут не найден' }) })
app.use(errors)

const port = Number(process.env.PORT || 3000)
app.listen(port, '127.0.0.1', () => {
  console.log('http://127.0.0.1:' + port)
})
