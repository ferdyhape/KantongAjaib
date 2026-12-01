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

export type Category = { id: number; name: string; kind: string | null; archived: boolean; locked: boolean }
export type Need = {
  id: number
  category_id: number
  name: string
  token_value: string
  type: 'tetap' | 'fleksibel'
  pay_method: 'langsung' | 'token' | null
  due_day: number | null
  is_tekor: boolean
  archived: boolean
}
export type NewNeed = {
  name: string
  category_id: number
  token_value: string
  type: 'tetap' | 'fleksibel'
  pay_method?: 'langsung' | 'token'
  due_day?: number
  is_tekor?: boolean
}
export type Pocket = {
  id: number
  kind: 'utama' | 'token' | 'tekor' | 'sisa' | 'tabungan'
  name: string
  balance: string
  archived: boolean
  target: string | null
  is_default_loan: boolean
}
export type SavingInput = { name: string; target?: string | null; is_default_loan?: boolean }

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

export const fetchCategories = () => request<Category[]>('GET', '/api/categories')
export const fetchNeeds = () => request<Need[]>('GET', '/api/needs')
export const fetchPockets = () => request<Pocket[]>('GET', '/api/pockets')
export const createNeed = (n: NewNeed) => request<Need>('POST', '/api/needs', n)
export const setNeedArchived = (id: number, archive: boolean) =>
  request<Need>('POST', `/api/needs/${id}/${archive ? 'archive' : 'restore'}`)
export const createSaving = (s: SavingInput) => request<Pocket>('POST', '/api/pockets', s)
export const updateSaving = (id: number, s: SavingInput) => request<Pocket>('PUT', `/api/pockets/${id}`, s)
export const setPocketArchived = (id: number, archive: boolean) =>
  request<Pocket>('POST', `/api/pockets/${id}/${archive ? 'archive' : 'restore'}`)
export const transfer = (t: { from_pocket_id: number; to_pocket_id: number; amount: string; note?: string }) =>
  request<unknown>('POST', '/api/transfers', t)
export const withdrawSisa = (id: number, w: { category_id: number; amount: string; note?: string }) =>
  request<unknown>('POST', `/api/pockets/${id}/withdraw`, w)
