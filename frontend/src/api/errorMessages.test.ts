import { describe, expect, it } from 'vitest'
import { errorText } from './errorMessages'
import { reasonDetailText, reasonText } from './reasonMessages'

describe('errorText', () => {
  it('memetakan kode ke teks Indonesia dengan rupiah dan tanggal', () => {
    expect(errorText('pocket.insufficient_balance', { pocket: 'Dompet Utama' })).toBe('Saldo Dompet Utama tidak cukup.')
    expect(errorText('loan.exceeds_owed', { owed: 25000 })).toBe('Pinjaman hanya Rp 25.000.')
    expect(errorText('period.not_ended', { period: '2026-12', date: '2026-12-24' })).toBe('Periode 2026-12 baru berakhir 24-12-2026.')
  })
  it('kode tidak dikenal menghasilkan undefined', () => {
    expect(errorText('x.unknown')).toBeUndefined()
    expect(errorText(undefined)).toBeUndefined()
  })
})

describe('reasonText', () => {
  const base = { reason: 'Allotment added', reason_detail: null }
  it('baris lama tanpa kunci memakai teks tersimpan', () => {
    expect(reasonText({ reason: 'Jatah ditambah', reason_detail: 'x' })).toBe('Jatah ditambah')
    expect(reasonDetailText({ reason: 'Jatah ditambah', reason_detail: 'x' })).toBe('x')
  })
  it('kunci dirender ke Indonesia dengan keterangan', () => {
    const row = { ...base, reason_key: 'allotment_added', reason_params: { name: 'Makan', tokens: 3, token_value: 10000 } }
    expect(reasonText(row)).toBe('Jatah ditambah')
    expect(reasonDetailText(row)).toBe('3 token × Rp 10.000')
  })
  it('pembatalan membawa alasan asli', () => {
    const row = { ...base, reason_key: 'reversal', reason_params: { original_key: 'savings_deposit', original_params: { pocket: 'Liburan' } } }
    expect(reasonText(row)).toBe('Batal: Nabung ke Liburan')
  })
})
