import { afterEach, describe, expect, it, vi } from 'vitest'
import i18n, { browserLocale, detectLocale, setLocale } from '@/i18n'
import { rp, rpShort } from '@/lib/money'
import en from './locales/en.json'
import id from './locales/id.json'

const base = (k: string) => k.replace(/_(one|other)$/, '')
const vars = (s: string) => [...new Set([...s.matchAll(/\{\{\s*(\w+)/g)].map((m) => m[1]))].sort().join(',')

function flat(o: object, p = ''): [string, string][] {
  return Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[p + k, v] as [string, string]] : flat(v as object, `${p}${k}.`)))
}

function byBase(c: object) {
  const out = new Map<string, Set<string>>()
  for (const [k, v] of flat(c)) {
    expect(v, k).not.toBe('')
    const s = out.get(base(k)) ?? new Set<string>()
    vars(v).split(',').filter(Boolean).forEach((x) => s.add(x))
    out.set(base(k), s)
  }
  return out
}

describe('paritas katalog id/en', () => {
  it('kunci dan variabel interpolasi sama', () => {
    const a = byBase(id)
    const b = byBase(en)
    expect([...b.keys()].sort()).toEqual([...a.keys()].sort())
    for (const [k, v] of a) expect([...(b.get(k) ?? [])].sort(), k).toEqual([...v].sort())
  })
})

describe('resolusi bahasa', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.removeItem('kantong-locale')
  })

  it('browser id* -> id, lainnya -> en', () => {
    const nav = vi.spyOn(navigator, 'language', 'get')
    nav.mockReturnValue('id-ID')
    expect(browserLocale()).toBe('id')
    nav.mockReturnValue('fr-FR')
    expect(browserLocale()).toBe('en')
  })

  it('prioritas: akun > localStorage > browser', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('id-ID')
    expect(detectLocale()).toBe('id')
    localStorage.setItem('kantong-locale', 'en')
    expect(detectLocale()).toBe('en')
    expect(detectLocale('id')).toBe('id')
    await setLocale('en')
    expect(i18n.language).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })
})

describe('format en', () => {
  it('rupiah memakai pemisah en', () => {
    expect(rp(1250000, 'en')).toContain('1,250,000')
    expect(rpShort(2500000, 'en')).toMatch(/M/)
  })
})
