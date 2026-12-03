import { rp } from '@/lib/money'

type Params = Record<string, unknown> | null | undefined
type ReasonRow = { reason: string; reason_detail: string | null; reason_key?: string | null; reason_params?: Params }

/**
 * Peta sementara kunci alasan log → teks Indonesia (sampai R6). Baris lama tanpa kunci memakai teks tersimpan apa adanya.
 * Kunci adalah kontrak dengan backend (backend/lang/en/log.php).
 */
const reasons: Record<string, (p: Record<string, unknown>) => string> = {
  opening_balance: () => 'Saldo awal',
  allotment_added: () => 'Jatah ditambah',
  allotment_approved: () => 'Jatah disetujui',
  allotment_reduced: () => 'Jatah dikurangi',
  savings_allotment_added: () => 'Nabung ditambah (jatah)',
  savings_allotment_approved: () => 'Nabung disetujui (jatah)',
  use_token: () => 'Pakai token',
  change: () => 'Kembalian',
  shortfall_close: () => 'Tutup kekurangan',
  bill: (p) => `Tagihan ${p.need}`,
  category: (p) => String(p.name),
  savings_deposit: (p) => `Nabung ke ${p.pocket}`,
  move: (p) => `Pindah ${p.from} ke ${p.to}`,
  loan_repayment: (p) => `Kembalikan pinjaman ke ${p.pocket}`,
  period_close: (p) => `Tutup Bulan ${p.period}`,
}

function details(key: string, p: Record<string, unknown>): string | null {
  switch (key) {
    case 'allotment_added':
    case 'allotment_approved':
    case 'allotment_reduced':
      return p.tokens ? `${p.tokens} token × ${rp(p.token_value as number)}` : String(p.name)
    case 'savings_allotment_added':
    case 'savings_allotment_approved':
      return String(p.name)
    case 'shortfall_close':
      return `${p.title} dari ${p.pocket}`
    case 'period_close':
      return p.from_main ? `sisa Dompet Utama ke ${p.pocket}` : `sisa ${p.pocket}`
    default:
      return null
  }
}

function reversalReason(p: Record<string, unknown>): string {
  const key = p.original_key as string | null | undefined
  const original = key ? reasonText({ reason: String(p.original_reason ?? ''), reason_detail: null, reason_key: key, reason_params: p.original_params as Params }) : String(p.original_reason ?? '')
  return `Batal: ${original}`
}

export function reasonText(row: ReasonRow): string {
  const key = row.reason_key
  if (!key) return row.reason
  if (key === 'reversal') return reversalReason(row.reason_params ?? {})
  const fn = reasons[key]
  return fn ? fn(row.reason_params ?? {}) : row.reason
}

/** Keterangan: catatan pengguna/data tersimpan bila ada, jika tidak diturunkan dari parameter kunci. */
export function reasonDetailText(row: ReasonRow): string | null {
  if (row.reason_detail) return row.reason_detail
  const key = row.reason_key
  if (!key) return null
  if (key === 'reversal') {
    const p = row.reason_params ?? {}
    const orig = p.original_key as string | undefined
    return orig ? details(orig, (p.original_params as Record<string, unknown>) ?? {}) : null
  }
  return details(key, row.reason_params ?? {})
}
