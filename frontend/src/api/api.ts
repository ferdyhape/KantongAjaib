import i18n, { currentLocale } from '@/i18n'
import { errorText } from '@/i18n/apiText'
import { emitSystemEvent } from '@/features/system/events'

export type Health = { status: string }
export type Locale = 'id' | 'en'
export type User = { id: number; name: string; email: string; can_backup: boolean; locale?: Locale; role?: 'user' | 'admin'; permissions?: string[] }
export type Settings = {
  period_start_day: number
  notification_email: string | null
  leftover_threshold: string | null
  timezone: string | null
  default_send_hour: number | null
  salary_day: number | null
  salary_estimate: string | null
  locale?: Locale
}

export type Category = { id: number; name: string; kind: string | null; archived: boolean; locked: boolean }
export type Need = {
  id: number
  category_id: number
  name: string
  token_value: string
  type: 'fixed' | 'flexible'
  pay_method: 'direct' | 'token' | null
  due_day: number | null
  is_shortfall: boolean
  estimate: string | null
  archived: boolean
  freq_times: number | null
  freq_every: number | null
  freq_unit: 'day' | 'week' | 'month' | null
  freq_used: number | null
  uses_60d: number
  last_used_on: string | null
  tokens_left: number | null
}
export type NewNeed = {
  name: string
  category_id: number
  token_value: string
  type: 'fixed' | 'flexible'
  pay_method?: 'direct' | 'token'
  due_day?: number
  estimate?: string
  is_shortfall?: boolean
}
export type Pocket = {
  id: number
  kind: 'main' | 'token' | 'shortfall' | 'leftover' | 'savings'
  name: string
  balance: string
  archived: boolean
  target: string | null
  is_default_loan: boolean
}
export type SavingInput = { name: string; target?: string | null; is_default_loan?: boolean }

export type Reminder = {
  fund: string
  balance: string
  after: string
  bills: { need_id: number; name: string; estimate: string | null; due_on: string }[]
}

export class ApiError extends Error {
  status: number
  errors: Record<string, string[]>
  reminder?: Reminder
  code?: string

  constructor(status: number, message: string, errors: Record<string, string[]> = {}, reminder?: Reminder, code?: string) {
    super(message)
    this.status = status
    this.errors = errors
    this.reminder = reminder
    this.code = code
  }
}

function xsrfToken() {
  const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)
  return m ? decodeURIComponent(m[1]) : ''
}

// Dev only: ?loading=2000 holds GETs for 2 seconds, ?loading=hold holds them indefinitely, ?loading=off turns it off.
// Kept in sessionStorage so it stays active across page navigation.
function loadingHold(): number {
  if (!import.meta.env.DEV) return 0
  const q = new URLSearchParams(location.search).get('loading')
  if (q !== null) sessionStorage.setItem('loadingHold', q)
  const v = sessionStorage.getItem('loadingHold')
  if (v === 'hold') return Infinity
  const ms = Number(v)
  return Number.isFinite(ms) && ms > 0 ? ms : 0
}

/** Addresses that answer 401 as part of their own flow (wrong password, no session yet); not an expired session. */
const AUTH_FLOW = /^\/api\/(me|login|register|verify-email|forgot-password|reset-password)/

let networkDown = false

/** Interceptor: expired session (401), access denied (general 403), and server errors (5xx) are announced to the UI. */
function notifyFailure(error: ApiError, url: string) {
  if (error.status === 401 && !AUTH_FLOW.test(url)) emitSystemEvent({ type: 'unauthenticated' })
  else if (error.status === 403 && (!error.code || error.code === 'auth.forbidden')) emitSystemEvent({ type: 'notice', message: error.message })
  else if (error.status === 419 || error.status >= 500) emitSystemEvent({ type: 'notice', message: error.message })
}

async function request<T>(method: string, url: string, body?: unknown, retriedCsrf = false): Promise<T> {
  const hold = method === 'GET' && !url.startsWith('/api/me') ? loadingHold() : 0
  if (hold === Infinity) await new Promise<never>(() => {})
  else if (hold > 0) await new Promise((r) => setTimeout(r, hold))
  const headers: Record<string, string> = { Accept: 'application/json', 'Accept-Language': currentLocale() }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') headers['X-XSRF-TOKEN'] = xsrfToken()

  let res: Response
  try {
    res = await fetch(url, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (e) {
    if (!(e instanceof TypeError)) throw e
    networkDown = true
    emitSystemEvent({ type: 'offline' })
    throw new ApiError(0, i18n.t('errors.network.offline'), {}, undefined, 'network.offline')
  }
  if (networkDown) {
    networkDown = false
    emitSystemEvent({ type: 'online' })
  }
  if (!res.ok) {
    // 419: CSRF token expired. Fetch a new one and retry once; this request was rejected before being processed.
    if (res.status === 419 && !retriedCsrf) {
      await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin' })
      return request<T>(method, url, body, true)
    }
    const data = await res.json().catch(() => ({}))
    // A generic validation message must not overwrite per-field messages.
    const text = data.code === 'validation.failed' ? undefined : errorText(data.code, data.params)
    // Text from the i18n catalog by code; 422 overrides each field message so the UI does not change.
    const errors: Record<string, string[]> | undefined =
      text && data.errors ? Object.fromEntries(Object.keys(data.errors).map((f) => [f, [text]])) : data.errors
    // 5xx: never shows server text other than catalog text.
    const message = res.status >= 500 ? i18n.t('errors.server.error') : (text ?? data.message ?? i18n.t('errors.httpStatus', { status: res.status }))
    const error = new ApiError(res.status, message, errors, data.reminder, data.code ?? (res.status >= 500 ? 'server.error' : undefined))
    notifyFailure(error, url)
    throw error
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

export async function register(name: string, email: string, password: string, confirmation: string) {
  await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin' })
  return request<{ status: string; email: string }>('POST', '/api/register', { name, email, password, password_confirmation: confirmation, locale: currentLocale() })
}

export async function verifyEmail(email: string, code: string) {
  await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin' })
  return request<User>('POST', '/api/verify-email', { email, code })
}

export async function resendCode(email: string) {
  await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin' })
  return request<{ status: string }>('POST', '/api/verify-email/resend', { email })
}

export async function forgotPassword(email: string) {
  await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin' })
  return request<{ status: string }>('POST', '/api/forgot-password', { email })
}

export async function resetPassword(token: string, email: string, password: string, confirmation: string) {
  await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin' })
  return request<{ status: string }>('POST', '/api/reset-password', { token, email, password, password_confirmation: confirmation })
}

export const fetchCategories = () => request<Category[]>('GET', '/api/categories')
export const fetchNeeds = () => request<Need[]>('GET', `/api/needs?today=${new Date().toLocaleDateString('sv-SE')}`)
export const fetchPockets = () => request<Pocket[]>('GET', '/api/pockets')
export const createNeed = (n: NewNeed) => request<Need>('POST', '/api/needs', n)
export const setNeedArchived = (id: number, archive: boolean) =>
  request<Need>('POST', `/api/needs/${id}/${archive ? 'archive' : 'restore'}`)
export const createSaving = (s: SavingInput) => request<Pocket>('POST', '/api/pockets', s)
export const updateSaving = (id: number, s: SavingInput) => request<Pocket>('PUT', `/api/pockets/${id}`, s)
export const setPocketArchived = (id: number, archive: boolean) =>
  request<Pocket>('POST', `/api/pockets/${id}/${archive ? 'archive' : 'restore'}`)
export const transfer = (t: { from_pocket_id: number; to_pocket_id: number; amount: string; note?: string; confirm_bill_reminder?: boolean }) =>
  request<unknown>('POST', '/api/transfers', t)
export const withdrawLeftover = (id: number, w: { category_id: number; amount: string; note?: string }) =>
  request<unknown>('POST', `/api/pockets/${id}/withdraw`, w)

export type AllotmentItem = {
  id: number
  kind: 'token' | 'savings'
  need_id: number | null
  pocket_id: number | null
  name: string
  category_name: string | null
  token_value: string | null
  tokens: number | null
  amount: string
  freq_times?: number | null
  freq_every?: number | null
  freq_unit?: 'day' | 'week' | 'month' | null
  inactive: boolean
  reducible?: number
}
export type Allotment = {
  id: number
  period: string
  status: 'draft' | 'approved'
  source: 'blank' | 'copy' | 'template'
  items: AllotmentItem[]
  total: string
}
export type AllotmentState = {
  period: string
  allotment: Allotment | null
  can_copy: boolean
  previous_period: string | null
  has_template: boolean
  blocked_by: string | null
  main_balance: string
}
export type FreqBody = { freq_times: number | null; freq_every: number | null; freq_unit: 'day' | 'week' | 'month' | null }
export type AllotmentRow = ({ need_id: number; tokens: number } & Partial<FreqBody>) | { pocket_id: number; amount: string }

export const fetchAllotment = () => request<AllotmentState>('GET', '/api/allotments/current')
export const createAllotment = (source: Allotment['source']) => request<AllotmentState>('POST', '/api/allotments', { source })
export const discardAllotment = (id: number) => request<AllotmentState>('DELETE', `/api/allotments/${id}`)
export type Confirm = { confirm_bill_reminder?: boolean }
export const addAllotmentItem = (id: number, row: AllotmentRow & Confirm) => request<AllotmentState>('POST', `/api/allotments/${id}/items`, row)
export const updateAllotmentItem = (id: number, item: number, v: (({ tokens: number } & Partial<FreqBody>) | { amount: string }) & Confirm) =>
  request<AllotmentState>('PUT', `/api/allotments/${id}/items/${item}`, v)
export const removeAllotmentItem = (id: number, item: number) => request<AllotmentState>('DELETE', `/api/allotments/${id}/items/${item}`)
export const approveAllotment = (id: number, c: Confirm = {}) => request<AllotmentState>('POST', `/api/allotments/${id}/approve`, c)
export const saveAllotmentTemplate = (id: number) => request<AllotmentState>('POST', `/api/allotments/${id}/template`)

export type Txn = {
  id: number
  type: 'token' | 'income' | 'expense' | 'transfer'
  title: string
  note: string | null
  amount: string
  paid: string
  change: string
  shortfall: string
  occurred_on: string
  backdated: boolean
  reversed_at: string | null
  need_id: number | null
  tokens?: number | null
  category_id?: number | null
}
export type SourceRow = { pocket_id: number; amount: string }
export type PlanRow = { pocket_id: number; name: string; kind: Pocket['kind']; amount: string; available: string }
export type NewTxn = {
  type: 'token' | 'income' | 'expense'
  need_id?: number
  tokens?: number
  paid?: string
  amount?: string
  category_id?: number
  note?: string
  occurred_on?: string
  sources?: SourceRow[]
  confirm_bill_reminder?: boolean
}
export type TxnPreview = {
  title: string
  value: string
  paid: string
  used_tokens: number
  extra_tokens: number
  change: string
  shortfall: string
  plan: PlanRow[]
  uncovered: string
  options: PlanRow[]
  borrows: boolean
  loan_total: string
}
export type Loans = { loans: { pocket_id: number; name: string; owed: string }[]; total_owed: string }

export const fetchTransactions = () => request<Txn[]>('GET', '/api/transactions')
export type TxnPage = { data: Txn[]; current_page: number; last_page: number }
export type TxnFilter = { type?: Txn['type']; month?: string; q?: string; need_id?: number }
export const fetchTransactionsPage = (page: number, f: TxnFilter = {}) => {
  const p = new URLSearchParams({ page: String(page) })
  if (f.type) p.set('type', f.type)
  if (f.month) p.set('month', f.month)
  if (f.q) p.set('q', f.q)
  if (f.need_id) p.set('need_id', String(f.need_id))
  return request<TxnPage>('GET', `/api/transactions?${p}`)
}
export const fetchTransaction = (id: number) => request<Txn>('GET', `/api/transactions/${id}`)
export type PocketLogRow = {
  id: number; event: string; amount: string; reason: string; reason_detail: string | null; occurred_at: string; period: string
  reason_key: string | null; reason_params: Record<string, unknown> | null
  reference: string | null; flags: Record<string, unknown> | null; need_id: number | null
  direction: 'in' | 'out' | null; transaction_id: number | null; reverses_id: number | null
  from_pocket_id: number | null; to_pocket_id: number | null; from_name: string | null; to_name: string | null
}
export const fetchLogEntry = (id: number) => request<PocketLogRow>('GET', `/api/log/${id}`)
export const fetchPocketLogs = (id: number) => request<PocketLogRow[]>('GET', `/api/pockets/${id}/logs`)
export type LogPage = { data: PocketLogRow[]; current_page: number; last_page: number }
export type LogFilter = { pocket_id?: number; kind?: string; event?: string; period?: string }
export const fetchLogPage = (page: number, f: LogFilter = {}) => {
  const p = new URLSearchParams({ page: String(page) })
  if (f.pocket_id) p.set('pocket_id', String(f.pocket_id))
  if (f.kind) p.set('kind', f.kind)
  if (f.event) p.set('event', f.event)
  if (f.period) p.set('period', f.period)
  return request<LogPage>('GET', `/api/log?${p}`)
}
export const fetchTxnNotes = () => request<string[]>('GET', '/api/transactions/notes')
export type TxnHints = Record<'expense' | 'income', { amounts: number[]; category_id: number | null }>
export const fetchTxnHints = () => request<TxnHints>('GET', '/api/transactions/hints')
export const previewTransaction = (t: NewTxn) => request<TxnPreview>('POST', '/api/transactions/preview', t)
export const createTransaction = (t: NewTxn) => request<Txn>('POST', '/api/transactions', t)
export const reverseTransaction = (id: number) => request<Txn>('POST', `/api/transactions/${id}/reverse`)
export const fetchLoans = () => request<Loans>('GET', '/api/loans')
export const repayLoan = (r: { pocket_id: number; amount: string; note?: string }) => request<unknown>('POST', '/api/loans/repay', r)

export type Bill = {
  need_id: number
  name: string
  pay_method: 'direct' | 'token'
  due_day: number
  due_on: string
  overridden: boolean
  estimate: string | null
  token_value: string
  paid: boolean
  paid_on: string | null
  paid_amount: string | null
  days_left: number
}
export type Bills = { period: string; bills: Bill[]; fund: string }

export const fetchBills = () => request<Bills>('GET', '/api/bills')
export const setBillDue = (needId: number, due_on: string | null) => request<Bills>('PUT', `/api/bills/${needId}/due`, { due_on })
export type ClosingSummary = {
  period: string
  income: string
  spending_total: string
  spending_by_category: { category: string; total: string }[]
  change: string
  shortfall_used: string
  extra_tokens: number
  loans_taken: string
  loans_repaid: string
  loans_outstanding: string
  bills: { name: string; paid: boolean; paid_amount: string | null; pay_method: string }[]
  pockets: { pocket: string; kind: string; opening: string; closing: string }[]
  comparison: { period: string; income: string; spending_total: string } | null
  unpaid_token_bills?: { name: string; note: string }[]
  closing?: {
    leftover_moved: { pocket: string; amount: string }[]
    main_buckets: { pocket: string; amount: string }[]
    main_carried: string
  }
}
export type ClosingPreview = {
  target: { allotment_id: number; period: string; starts_on: string; ends_on: string; closable: boolean } | null
  unpaid_token_bills?: { need_id: number; name: string; due_on: string }[]
  leftover?: { pocket_id: number; name: string; kind: string; amount: string }[]
  main?: { balance: string; new_income: string; splittable: string }
  split_targets?: { id: number; name: string; kind: string }[]
  leftover_suggestion?: { balance: string; threshold: string } | null
  summary?: ClosingSummary
}
export type ClosingRow = { id: number; period: string; closed_at: string; income: string; spending_total: string }
export type ClosingDetail = { id: number; period: string; closed_at: string; summary: ClosingSummary }

export const fetchClosingPreview = () => request<ClosingPreview>('GET', '/api/period/close')
export const closePeriod = (b: { accept_unpaid: boolean; main_split: { pocket_id: number; amount: string }[] }) =>
  request<{ period: string; summary: ClosingSummary }>('POST', '/api/period/close', b)
export const fetchClosings = () => request<ClosingRow[]>('GET', '/api/period/closings')
export const fetchClosing = (id: number) => request<ClosingDetail>('GET', `/api/period/closings/${id}`)

export type ReportCell = {
  period: string
  allotment_tokens: number
  allotment_amount: string
  used_tokens: number
  extra_tokens: number
  change: string
  shortfall: string
  net: string
  verdict: 'under_budget' | 'over_budget' | 'on_budget'
  backdated_count: number
  backdated_amount: string
}
export type ReportNeed = { need_id: number | null; name: string; color: string | null; cells: ReportCell[] }
export type ReportTotal = Omit<ReportCell, 'allotment_tokens' | 'allotment_amount' | 'used_tokens' | 'extra_tokens'>
export type ReportSaldo = {
  period: string
  leftover: string
  loans_outstanding: string
  savings: { pocket_id: number; name: string; expected: string; loan: string; available: string }[]
}
export type ReportPeriod = { period: string; status: 'closed' | 'open' }
export type Report = {
  basis: 'record' | 'event'
  available_periods: ReportPeriod[]
  range: { from: string; to: string }
  periods: ReportPeriod[]
  needs: ReportNeed[]
  totals: ReportTotal[]
  balances: ReportSaldo[]
}
export const fetchReport = (q: { from?: string; to?: string; last?: number; basis: 'record' | 'event' }) => {
  const p = new URLSearchParams({ basis: q.basis })
  if (q.from) p.set('from', q.from)
  if (q.to) p.set('to', q.to)
  if (q.last) p.set('last', String(q.last))
  return request<Report>('GET', `/api/reports?${p}`)
}

export type NotifMode = 'off' | 'app' | 'email'
export type Notif = {
  id: number
  type_key: string
  title: string
  body: string
  link: string | null
  amount: string | null
  important: boolean
  read_at: string | null
  created_at: string
}
export type NotifList = { unread: number; items: Notif[] }
export type NotifType = {
  key: string
  label: string
  description: string
  mode: NotifMode
  custom_mode: NotifMode | null
  important: boolean
  send_hour: number | null
  percent: number | null
  has_percent: boolean
}
export type NotifGroup = { key: string; label: string; mode: NotifMode; types: NotifType[] }
export type NotifTypePatch = { mode?: NotifMode | null; important?: boolean | null; send_hour?: number | null; percent?: number | null }
export const fetchNotifications = () => request<NotifList>('GET', '/api/notifications')
export const readNotification = (id: number) => request<Notif>('POST', `/api/notifications/${id}/read`)
export const readAllNotifications = () => request<{ ok: boolean }>('POST', '/api/notifications/read-all')
export const fetchNotifPrefs = () => request<{ groups: NotifGroup[] }>('GET', '/api/notification-prefs')
export const saveNotifPrefs = (p: { groups?: Record<string, { mode: NotifMode }>; types?: Record<string, NotifTypePatch> }) =>
  request<{ groups: NotifGroup[] }>('PUT', '/api/notification-prefs', p)
