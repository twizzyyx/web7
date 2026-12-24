const id = { type: 'string', pattern: '^[a-fA-F0-9]{24}$', example: '507f191e810c19729de860ea' }
const name = { type: 'string', minLength: 1, maxLength: 100, example: 'Роман' }
const email = { type: 'string', format: 'email', maxLength: 254, example: 'student@example.org' }
const price = { type: 'integer', minimum: 1, maximum: 10000000, example: 1500 }
const quantity = { type: 'integer', minimum: 1, maximum: 1000, example: 2 }
const password = { type: 'string', format: 'password', writeOnly: true, minLength: 8, description: 'До 72 байт UTF-8' }
const product = { name: { ...name, example: 'Клавиатура' }, price }
const order = { userId: id, productId: id, quantity }

function object(properties: object, required = Object.keys(properties)) {
  return { type: 'object', properties, required, additionalProperties: false }
}

function patch(properties: object) {
  return { type: 'object', properties, minProperties: 1, additionalProperties: false }
}

const schemas = {
  User: object({ _id: id, name, email }),
  NewUser: object({ name, email, password }),
  EditUser: patch({ name, email, password }),
  Product: object({ _id: id, ...product }),
  NewProduct: object(product),
  EditProduct: patch(product),
  Order: object({ _id: id, ...order, unitPrice: price, total: { type: 'integer', example: 3000 } }),
  NewOrder: object({ productId: id, quantity }),
  EditOrder: patch({ productId: id, quantity }),
  Login: object({ email, password }),
  Session: object({ user: ref('User'), token: { type: 'string' } })
}

function ref(model: string) {
  return { $ref: '#/components/schemas/' + model }
}

function json(schema: object) {
  return { 'application/json': { schema } }
}

function body(model: string) {
  return { required: true, content: json(ref(model)) }
}

function response(schema: object) {
  return { description: 'Успешно', content: json(schema) }
}

const errors = {
  400: { description: 'Некорректные поля или идентификатор' },
  404: { description: 'Запись не найдена' },
  409: { description: 'Почта занята или запись используется в заказе' }
}

function crud(model: string, path: string, tag: string) {
  const tags = [tag]
  const read = response(ref(model))
  const locked = [{ bearerAuth: [] }]
  const denied = { 401: { description: 'Нужен токен' }, 403: { description: 'Нет доступа' } }
  const publicRead = model === 'Product'
  const publicCreate = model === 'User'
  return {
    [path]: {
      get: {
        tags, summary: 'Получить список', security: publicRead ? [] : locked,
        responses: { 200: response({ type: 'array', items: ref(model) }), ...(publicRead ? {} : denied) }
      },
      post: {
        tags, summary: 'Создать запись', security: publicCreate ? [] : locked, requestBody: body('New' + model),
        responses: { 201: read, ...errors, ...(publicCreate ? {} : denied) }
      }
    },
    [path + '/{id}']: {
      parameters: [{ name: 'id', in: 'path', required: true, schema: id }],
      get: {
        tags, summary: 'Найти по ID', security: publicRead ? [] : locked,
        responses: { 200: read, ...errors, ...(publicRead ? {} : denied) }
      },
      patch: {
        tags, summary: 'Изменить поля', security: locked, requestBody: body('Edit' + model),
        responses: { 200: read, ...errors, ...denied }
      },
      delete: {
        tags, summary: 'Удалить запись', security: locked,
        responses: { 204: { description: 'Удалено' }, ...errors, ...denied }
      }
    }
  }
}

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Магазин компьютерных аксессуаров',
    version: '1.0.0',
    description: 'Цена в целых рублях. Заказ содержит один товар. Для изменения передайте только нужные поля. Регистрация через POST /users. Вход через POST /auth/login. Вставьте token в Authorize без префикса Bearer. Токен действует один час. Профиль и заказы доступны только владельцу. Каталог читается без входа, изменяется после входа.'
  },
  components: { schemas, securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  paths: {
    '/auth/login': {
      post: {
        tags: ['Вход'], summary: 'Войти', requestBody: body('Login'),
        responses: { 200: response(ref('Session')), 400: errors[400], 401: { description: 'Неверные данные' } }
      }
    },
    ...crud('User', '/users', 'Пользователи'),
    ...crud('Product', '/products', 'Товары'),
    ...crud('Order', '/orders', 'Заказы')
  }
}
