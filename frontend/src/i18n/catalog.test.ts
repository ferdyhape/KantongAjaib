import { describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import id from './locales/id.json'

const files = import.meta.glob<string>(['/src/**/*.{ts,tsx}', '!/src/**/*.test.{ts,tsx}', '!/src/test/**'], { query: '?raw', import: 'default', eager: true })
const has = (key: string) => {
  let node: unknown = id
  for (const part of key.split('.')) {
    if (!node || typeof node !== 'object' || !(part in node)) return false
    node = (node as Record<string, unknown>)[part]
  }
  return typeof node === 'string'
}

describe('katalog id.json', () => {
  it('memuat setiap kunci literal t(...) dan i18nKey', () => {
    const missing: string[] = []
    const re = /\bt\(\s*'([\w.]+)'|i18nKey="([\w.]+)"/g
    for (const [file, text] of Object.entries(files)) {
      for (const m of text.matchAll(re)) {
        const key = m[1] ?? m[2]
        if (!has(key) && !has(`${key}_other`)) missing.push(`${file}: ${key}`)
      }
    }
    expect(Object.keys(files).length).toBeGreaterThan(30)
    expect(missing).toEqual([])
  })

  it('tidak berisi nilai kosong', () => {
    const empty: string[] = []
    const walk = (o: Record<string, unknown>, p: string) => {
      for (const [k, v] of Object.entries(o)) {
        if (typeof v === 'object' && v) walk(v as Record<string, unknown>, `${p}${k}.`)
        else if (v === '') empty.push(`${p}${k}`)
      }
    }
    walk(id, '')
    expect(empty).toEqual([])
  })
})

describe('plural', () => {
  it('memakai _one dan _other sesuai bahasa', async () => {
    i18n.addResourceBundle('en', 'translation', { n: { item_one: '{{count}} item', item_other: '{{count}} items' } })
    expect(i18n.t('n.item', { count: 1, lng: 'en' })).toBe('1 item')
    expect(i18n.t('n.item', { count: 3, lng: 'en' })).toBe('3 items')
  })

  it('bahasa Indonesia hanya punya bentuk _other', () => {
    expect(i18n.t('home.needsCount', { count: 1 })).toBe(i18n.t('home.needsCount', { count: 5 }).replace('5', '1'))
  })
})
