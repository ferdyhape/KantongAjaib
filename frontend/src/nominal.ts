const NUM = '[\\d.,]+(?:k|rb|jt)?'
const EXPR = new RegExp(`^${NUM}(?:[-+*/]${NUM})+$`)
const OP = /[-+*/x×÷:]/

function toNumber(tok: string): number {
  const m = tok.match(/^([\d.,]+?)(k|rb|jt)?$/)
  if (!m) return NaN
  const body = m[1]
  const mult = m[2] === 'jt' ? 1_000_000 : m[2] ? 1000 : 1
  // Titik = pemisah ribuan; koma = desimal.
  return Number(body.replace(/\./g, '').replace(',', '.')) * mult
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/rp/g, '').replace(/\s+/g, '').replace(/[x×]/g, '*').replace(/[÷:]/g, '/')
}

export const hasOperator = (s: string) => OP.test(s.trim().replace(/^rp/i, ''))

/** Hitung ekspresi sederhana (+ - * / dengan prioritas), mis. "25.000+15rb*2". Null bila belum utuh/tidak valid. */
export function evalExpr(input: string): number | null {
  const s = normalize(input)
  if (!EXPR.test(s)) return null
  const parts = s.match(new RegExp(`${NUM}|[-+*/]`, 'g')) ?? []
  const terms: number[] = []
  const ops: string[] = []
  let cur = toNumber(parts[0] ?? '')
  for (let i = 1; i < parts.length; i += 2) {
    const op = parts[i]
    const n = toNumber(parts[i + 1] ?? '')
    if (op === '*') cur *= n
    else if (op === '/') cur /= n
    else { terms.push(cur); ops.push(op); cur = n }
  }
  terms.push(cur)
  let total = terms[0]
  ops.forEach((op, i) => { total += op === '+' ? terms[i + 1] : -terms[i + 1] })
  return Number.isFinite(total) ? total : null
}

/** Ubah teks tempelan ("Rp 1.250.000,00", "1,5jt", "25.000+5.000") menjadi angka bulat tak negatif, atau null. */
export function parseNominal(input: string): number | null {
  if (hasOperator(input)) {
    const v = evalExpr(input)
    return v === null || v < 0 ? null : Math.floor(v)
  }
  const s = normalize(input)
  if (!/^[\d.,]+(?:k|rb|jt)?$/.test(s)) return null
  const suffix = /(k|rb|jt)$/.test(s)
  if (suffix) {
    const v = toNumber(s)
    return Number.isFinite(v) ? Math.floor(v) : null
  }
  // Buang desimal di ujung: ",00" atau ".5" (titik 3 digit = ribuan).
  const trimmed = s.replace(/,\d{1,2}$/, '').replace(/\.\d{1,2}$/, '')
  const digits = trimmed.replace(/\D/g, '')
  return digits === '' ? null : Number(digits)
}
