export type Health = { status: string }
export type User = { id: number; name: string; email: string }
export type Settings = {
  period_start_day: number
  notification_email: string | null
  kantong_sisa_threshold: string | null
  timezone: string | null
  default_send_hour: number | null
  salary_day: number | null
  salary_estimate: string | null
}

export class ApiError extends Error {
  status: number
  errors: Record<string, string[]>

  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

function xsrfToken() {
  const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)
  return m ? decodeURIComponent(m[1]) : ''
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') headers['X-XSRF-TOKEN'] = xsrfToken()

  const res = await fetch(url, {
    method,
    headers,
    credentials: 'same-origin',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new ApiError(res.status, data.message ?? `Server menjawab ${res.status}`, data.errors)
  }
  return res.json()
}

export const fetchHealth = () => request<Health>('GET', '/api/health')
export const fetchMe = () => request<User>('GET', '/api/me')
export const fetchSettings = () => request<Settings>('GET', '/api/settings')
export const saveSettings = (s: Settings) => request<Settings>('PUT', '/api/settings', s)
export const logout = () => request<{ status: string }>('POST', '/api/logout')

export async function login(email: string, password: string) {
  await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin' })
  return request<User>('POST', '/api/login', { email, password })
}
