import api, { unwrapList } from './client.js'
/**
 * VYORA API endpoints.
 * All backend URL paths are maintained in this file.
 */
const list = (path) => async () => {
  const response = await api.get(path)
  const items = unwrapList(response)
  if (!items) {
    throw new Error(`Unexpected response shape from ${path}`)
  }
  return items
}
const create = (path) => async (payload) => {
  const response = await api.post(path, payload)
  return response.data
}
export const productsApi = {
  list: list('/products'),
  create: create('/products'),
  update: async (id, payload) =>
    (await api.put(`/products/${id}`, payload)).data,
  remove: async (id) =>
    (await api.delete(`/products/${id}`)).data,
}
export const salesApi = {
  list: list('/sales'),
  create: create('/sales'),
}
export const expensesApi = {
  list: list('/expenses'),
  create: create('/expenses'),
}
export const customersApi = {
  list: list('/customers'),
  create: create('/customers'),
}
export const udhaarApi = {
  list: list('/udhaar'),
  create: create('/udhaar'),
  recordPayment: async (id, amount) =>
    (await api.post(`/udhaar/${id}/payments`, { amount })).data,
}
export const dashboardApi = {
  summary: async () =>
    (await api.get('/dashboard/summary')).data,
}
export const assistantApi = {
  /** Ask VYORA's live Adaption-powered assistant. */
  ask: async ({ message, language }) => {
    const response = await api.post('/assistant/chat', {
      message,
      language,
    })
    const payload = response.data ?? {}
    const text =
      payload.data?.answer ??
      payload.data?.reply ??
      payload.answer ??
      payload.reply ??
      ''
    if (typeof text !== 'string' || !text.trim()) {
      throw new Error('The assistant returned an empty reply')
    }
    return {
      text: text.trim(),
      demo: false,
    }
  },
}
export const healthApi = {
  check: async () =>
    (await api.get('/health')).data,
}