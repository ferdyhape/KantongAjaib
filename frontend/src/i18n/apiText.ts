import i18n from './index'

type Params = Record<string, unknown> | null | undefined
export type ReasonRow = { reason: string; reason_detail: string | null; reason_key?: string | null; reason_params?: Params }

/**
 * API error text from the catalog (`errors.<code>`), or undefined if the code is unknown.
  * The code is a contract with the backend (backend/lang/en/errors.php); a backend test ensures both match.
  * Rupiah parameters are sent raw and formatted via `{{name, rupiah}}` in the catalog.
 */
export function errorText(code: string | undefined, params: Record<string, unknown> = {}): string | undefined {
  const key = code ? `errors.${code}` : undefined
  return key && i18n.exists(key) ? i18n.t(key, params) : undefined
}

const asParams = (p: Params): Record<string, unknown> => p ?? {}

function details(key: string, p: Record<string, unknown>): string | null {
  switch (key) {
    case 'allotment_added':
    case 'allotment_approved':
    case 'allotment_reduced':
      return p.tokens ? i18n.t('reasonDetails.tokens', { count: Number(p.tokens), value: p.token_value }) : String(p.name)
    case 'savings_allotment_added':
    case 'savings_allotment_approved':
      return String(p.name)
    case 'shortfall_close':
      return i18n.t('reasonDetails.shortfall_close', p)
    case 'period_close':
      return i18n.t(p.from_main ? 'reasonDetails.period_close_main' : 'reasonDetails.period_close', p)
    default:
      return null
  }
}

function reversalReason(p: Record<string, unknown>): string {
  const key = p.original_key as string | null | undefined
  const original = key ? reasonText({ reason: String(p.original_reason ?? ''), reason_detail: null, reason_key: key, reason_params: p.original_params as Params }) : String(p.original_reason ?? '')
  return i18n.t('reasons.reversal', { original })
}

/** Log reason: old rows without a key use the stored text as-is; keys are rendered from the catalog (`reasons.<key>`). */
export function reasonText(row: ReasonRow): string {
  const key = row.reason_key
  if (!key) return row.reason
  if (key === 'reversal') return reversalReason(asParams(row.reason_params))
  const path = `reasons.${key}`
  return i18n.exists(path) ? i18n.t(path, asParams(row.reason_params)) : row.reason
}

/** Description: the user's note/stored data if present, otherwise derived from the key parameters. */
export function reasonDetailText(row: ReasonRow): string | null {
  if (row.reason_detail) return row.reason_detail
  const key = row.reason_key
  if (!key) return null
  if (key === 'reversal') {
    const p = asParams(row.reason_params)
    const orig = p.original_key as string | undefined
    return orig ? details(orig, (p.original_params as Record<string, unknown>) ?? {}) : null
  }
  return details(key, asParams(row.reason_params))
}
