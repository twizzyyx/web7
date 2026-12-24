import mongoose from 'mongoose'
import { User } from './models/User.js'

export async function connectDB() {
  let uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/store_lr11_12'

  if (process.argv.includes('--demo')) {
    const { MongoMemoryServer } = await import('mongodb-memory-server-core')
    const { mkdirSync } = await import('node:fs')
    const { resolve } = await import('node:path')
    const dbPath = resolve('.mongo')
    mkdirSync(dbPath, { recursive: true })
    const mongo = await MongoMemoryServer.create({
      binary: { version: '7.0.48' },
      instance: { dbPath, storageEngine: 'wiredTiger', args: process.platform === 'win32' ? [] : ['--nounixsocket'] }
    })
    uri = mongo.getUri('store_lr11_12')
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  await User.init()
}
