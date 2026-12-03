import { describe, expect, it } from 'vitest'
import { evalExpr, parseAmount } from './amountInput'
import { clock, dayLabel, formatNumber, monthYear, shortPeriod } from './format'
import { rp, rpShort } from './money'

describe('rp per bahasa', () => {
  it('id memakai titik ribuan', () => {
    expect(rp(1250000, 'id')).toBe('Rp 1.250.000')
    expect(rp('abc', 'id')).toBe('Rp 0')
  })
  it('en memakai koma ribuan', () => {
    expect(rp(1250000, 'en')).toBe('Rp 1,250,000')
    expect(formatNumber(1234567, 'en')).toBe('1,234,567')
  })
  it('mengikuti bahasa aktif bila locale tidak diberikan', () => {
    expect(rp(1000)).toBe('Rp 1.000')
  })
})

describe('rpShort per bahasa', () => {
  it('id: rb/jt/M', () => {
    expect(rpShort(15000, 'id')).toBe('Rp\u00a015\u00a0rb')
    expect(rpShort(2500000, 'id')).toBe('Rp\u00a02,5\u00a0jt')
    expect(rpShort(3200000000, 'id')).toBe('Rp\u00a03,2\u00a0M')
  })
  it('en: K/M/B', () => {
    expect(rpShort(15000, 'en')).toBe('Rp\u00a015\u00a0K')
    expect(rpShort(2500000, 'en')).toBe('Rp\u00a02.5\u00a0M')
    expect(rpShort(3200000000, 'en')).toBe('Rp\u00a03.2\u00a0B')
    expect(rpShort(-500, 'en')).toBe('-Rp\u00a0500')
  })
})

describe('parseAmount per bahasa', () => {
  it('id: titik ribuan, koma desimal', () => {
    expect(parseAmount('Rp 1.250.000,00', 'id')).toBe(1250000)
    expect(parseAmount('1,5jt', 'id')).toBe(1500000)
    expect(parseAmount('25.000+15rb*2', 'id')).toBe(55000)
  })
  it('en: koma ribuan, titik desimal', () => {
    expect(parseAmount('1,250,000.00', 'en')).toBe(1250000)
    expect(parseAmount('Rp 1,250,000', 'en')).toBe(1250000)
    expect(parseAmount('1.5m', 'en')).toBe(1500000)
    expect(parseAmount('25,000+15k*2', 'en')).toBe(55000)
  })
  it('menolak masukan tidak valid', () => {
    expect(parseAmount('abc', 'id')).toBeNull()
    expect(parseAmount('5-10', 'en')).toBeNull()
    expect(evalExpr('1+', 'en')).toBeNull()
  })
})

describe('tanggal per bahasa', () => {
  it('id', () => {
    expect(monthYear('2026-12', 'id')).toBe('Desember 2026')
    expect(dayLabel('2026-12-03', {}, 'id')).toBe('3 Desember')
    expect(dayLabel('2026-12-03', { weekday: true, year: true }, 'id')).toBe('Kamis, 3 Desember 2026')
    expect(shortPeriod('2026-12', 'id')).toBe('Des 26')
  })
  it('en', () => {
    expect(monthYear('2026-12', 'en')).toBe('December 2026')
    expect(dayLabel('2026-12-03', { shortMonth: true }, 'en')).toBe('Dec 3')
    expect(shortPeriod('2026-12', 'en')).toBe('Dec 26')
  })
  it('jam 24 jam dengan detik', () => {
    expect(clock('2026-12-03T08:05:09', { seconds: true }, 'en')).toMatch(/^08:05:09$/)
  })
})
