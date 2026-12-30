const RAW_API_BASE_URL = import.meta.env.VITE_API_BASE_URL
const API_BASE_URL = (
  RAW_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '')
).replace(/\/+$/, '')

const TOKEN_STORAGE_KEY = 'careerlens_token'

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  }
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

/**
 * Native fetch wrapper that attaches Bearer tokens, handles JSON and FormData
 * (without manually setting Content-Type for FormData), and normalizes errors.
 */
export async function apiRequest(path, options = {}) {
  const { method = 'GET', body = null, headers = {}, auth = true } = options
  const requestHeaders = { ...headers }

  if (auth) {
    const token = getStoredToken()
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`
    }
  }

  const isFormData = body instanceof FormData
  let requestBody = body

  if (body && !isFormData && typeof body === 'object') {
    requestHeaders['Content-Type'] = 'application/json'
    requestBody = JSON.stringify(body)
  }

  if (!API_BASE_URL) {
    throw new ApiError(
      'Frontend API URL is not configured (VITE_API_BASE_URL).',
      0
    )
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: requestBody,
    })
  } catch {
    throw new ApiError(
      'Unable to reach the server. Please check that the backend is running.',
      0
    )
  }

  let payload = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    payload = await response.json()
  }

  if (!response.ok) {
    const message =
      payload?.message ||
      payload?.detail ||
      `Request failed with status ${response.status}.`
    throw new ApiError(message, response.status, payload)
  }

  return payload
}
