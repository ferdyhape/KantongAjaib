import { describe, expect, it } from 'vitest'
import { rpShort } from './money'

describe('rpShort', () => {
  it('meringkas dengan satu desimal tanpa nol di belakang', () => {
    expect(rpShort(850)).toBe('Rp 850')
    expect(rpShort(45000)).toBe('Rp 45 rb')
    expect(rpShort('1500000')).toBe('Rp 1,5 jt')
    expect(rpShort(4049000)).toBe('Rp 4 jt')
    expect(rpShort(2300000000)).toBe('Rp 2,3 M')
  })

  it('tidak menghasilkan 1.000 rb saat pembulatan melewati batas', () => {
    expect(rpShort(999999)).toBe('Rp 1 jt')
  })

  it('menangani negatif dan nilai tidak valid', () => {
    expect(rpShort(-1500000)).toBe('-Rp 1,5 jt')
    expect(rpShort(null)).toBe('Rp 0')
  })
})
