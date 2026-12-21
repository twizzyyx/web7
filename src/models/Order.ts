import { Schema, model } from 'mongoose'

const orderSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1, max: 1000, validate: Number.isInteger },
  unitPrice: { type: Number, required: true, min: 1 },
  total: { type: Number, required: true, min: 1 }
}, { versionKey: false })

export const Order = model('Order', orderSchema)
