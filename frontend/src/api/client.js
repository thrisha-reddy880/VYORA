
import axios from 'axios'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:5000/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

// Attach the saved login token to every API request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vyora_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export function describeApiError(error) {
  if (!error) return 'Unknown error'
  if (error.code === 'ERR_NETWORK') {
    return `Cannot reach the API at ${API_BASE_URL}`
  }
  if (error.code === 'ECONNABORTED') {
    return 'The API took too long to respond'
  }

  const status = error.response?.status
  const message =
    error.response?.data?.message || error.response?.data?.error

  if (status && message) return `${message} (${status})`
  if (status) return `API responded with status ${status}`

  return error.message || 'Unknown error'
}

export function unwrapList(response) {
  const payload = response?.data

  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.items)) return payload.items

  if (payload && typeof payload === 'object') {
    const firstArray = Object.values(payload).find(
      (value) => Array.isArray(value)
    )
    if (firstArray) return firstArray
  }

  return null
}
export default api