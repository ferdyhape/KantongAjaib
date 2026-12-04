import { describe, expect, it } from 'vitest'
import { evalExpr, parseAmount } from './amountInput'

describe('evalExpr', () => {
  it('menghitung dengan prioritas operator', () => {
    expect(evalExpr('25000+15000')).toBe(40000)
    expect(evalExpr('10000+5000*2')).toBe(20000)
    expect(evalExpr('1,5jt-500rb')).toBe(1_000_000)
    expect(evalExpr('3x15.000')).toBe(45000)
  })
  it('null bila belum utuh', () => {
    expect(evalExpr('25000+')).toBeNull()
    expect(evalExpr('25000')).toBeNull()
  })
})

describe('parseAmount', () => {
  it('membaca format tempelan umum', () => {
    expect(parseAmount('Rp 1.250.000,00')).toBe(1250000)
    expect(parseAmount('Rp1.250.000')).toBe(1250000)
    expect(parseAmount('125000')).toBe(125000)
    expect(parseAmount('1.5')).toBe(1)
    expect(parseAmount('1,5jt')).toBe(1_500_000)
    expect(parseAmount('25.000+5.000')).toBe(30000)
  })
  it('menolak teks bukan angka dan hasil negatif', () => {
    expect(parseAmount('halo')).toBeNull()
    expect(parseAmount('1000-5000')).toBeNull()
  })
})
