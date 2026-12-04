import { rulesFor, type LocaleRules } from './format'

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Number pattern per locale: digits with dot/comma then an optional multiplier suffix (id: k/rb/jt, en: k/m/b). */
function patterns(rules: LocaleRules) {
  const num = `[\\d.,]+(?:${Object.keys(rules.suffixes).sort((a, b) => b.length - a.length).join('|')})?`
  return {
    num,
    expr: new RegExp(`^${num}(?:[-+*/]${num})+$`),
    token: new RegExp(`${num}|[-+*/]`, 'g'),
    plain: new RegExp(`^${num}$`),
    suffix: new RegExp(`(${Object.keys(rules.suffixes).join('|')})$`),
    split: new RegExp(`^([\\d.,]+?)(${Object.keys(rules.suffixes).join('|')})?$`),
  }
}

const OP = /[-+*/x×÷:]/

function toNumber(tok: string, rules: LocaleRules): number {
  const m = tok.match(patterns(rules).split)
  if (!m) return NaN
  const mult = m[2] ? rules.suffixes[m[2]] : 1
  const body = m[1].split(rules.thousands).join('').replace(rules.decimal, '.')
  return Number(body) * mult
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/rp/g, '').replace(/\s+/g, '').replace(/[x×]/g, '*').replace(/[÷:]/g, '/')
}

export const hasOperator = (s: string) => OP.test(s.trim().replace(/^rp/i, ''))

/** Evaluates a simple expression (+ - * / with precedence), e.g. "25.000+15rb*2". Null if incomplete/invalid. */
export function evalExpr(input: string, locale?: string): number | null {
  const rules = rulesFor(locale)
  const p = patterns(rules)
  const s = normalize(input)
  if (!p.expr.test(s)) return null
  const parts = s.match(p.token) ?? []
  const terms: number[] = []
  const ops: string[] = []
  let cur = toNumber(parts[0] ?? '', rules)
  for (let i = 1; i < parts.length; i += 2) {
    const op = parts[i]
    const n = toNumber(parts[i + 1] ?? '', rules)
    if (op === '*') cur *= n
    else if (op === '/') cur /= n
    else { terms.push(cur); ops.push(op); cur = n }
  }
  terms.push(cur)
  let total = terms[0]
  ops.forEach((op, i) => { total += op === '+' ? terms[i + 1] : -terms[i + 1] })
  return Number.isFinite(total) ? total : null
}

/** Turns pasted text ("Rp 1.250.000,00", "1,5jt", "25.000+5.000") into a non-negative whole number, or null. Thousands/decimal separators follow the locale (en: "1,250,000.00"). */
export function parseAmount(input: string, locale?: string): number | null {
  const rules = rulesFor(locale)
  if (hasOperator(input)) {
    const v = evalExpr(input, locale)
    return v === null || v < 0 ? null : Math.floor(v)
  }
  const p = patterns(rules)
  const s = normalize(input)
  if (!p.plain.test(s)) return null
  if (p.suffix.test(s)) {
    const v = toNumber(s, rules)
    return Number.isFinite(v) ? Math.floor(v) : null
  }
  // Strip trailing decimals: ",00" (id) or ".5"; a 3-digit thousands separator group is not treated as decimals.
  const trimmed = s
    .replace(new RegExp(`${escapeRe(rules.decimal)}\\d{1,2}$`), '')
    .replace(new RegExp(`${escapeRe(rules.thousands)}\\d{1,2}$`), '')
  const digits = trimmed.replace(/\D/g, '')
  return digits === '' ? null : Number(digits)
}
