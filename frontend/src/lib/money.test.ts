import { describe, expect, it } from 'vitest'
import { rpShort } from './money'

describe('rpShort', () => {
  it('meringkas dengan satu desimal tanpa nol di belakang', () => {
    expect(rpShort(850)).toBe('Rp\u00a0850')
    expect(rpShort(45000)).toBe('Rp\u00a045\u00a0rb')
    expect(rpShort('1500000')).toBe('Rp\u00a01,5\u00a0jt')
    expect(rpShort(4049000)).toBe('Rp\u00a04\u00a0jt')
    expect(rpShort(2300000000)).toBe('Rp\u00a02,3\u00a0M')
  })

  it('tidak menghasilkan 1.000 rb saat pembulatan melewati batas', () => {
    expect(rpShort(999999)).toBe('Rp\u00a01\u00a0jt')
  })

  it('menangani negatif dan nilai tidak valid', () => {
    expect(rpShort(-1500000)).toBe('-Rp\u00a01,5\u00a0jt')
    expect(rpShort(null)).toBe('Rp\u00a00')
  })
})
