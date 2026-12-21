import { Schema, model } from 'mongoose'

const productSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  price: { type: Number, required: true, min: 1, max: 10000000, validate: Number.isInteger }
}, { versionKey: false })

export const Product = model('Product', productSchema)
