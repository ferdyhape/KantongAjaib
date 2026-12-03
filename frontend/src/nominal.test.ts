import { describe, expect, it } from 'vitest'
import { evalExpr, parseNominal } from './nominal'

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

describe('parseNominal', () => {
  it('membaca format tempelan umum', () => {
    expect(parseNominal('Rp 1.250.000,00')).toBe(1250000)
    expect(parseNominal('Rp1.250.000')).toBe(1250000)
    expect(parseNominal('125000')).toBe(125000)
    expect(parseNominal('1.5')).toBe(1)
    expect(parseNominal('1,5jt')).toBe(1_500_000)
    expect(parseNominal('25.000+5.000')).toBe(30000)
  })
  it('menolak teks bukan angka dan hasil negatif', () => {
    expect(parseNominal('halo')).toBeNull()
    expect(parseNominal('1000-5000')).toBeNull()
  })
})
