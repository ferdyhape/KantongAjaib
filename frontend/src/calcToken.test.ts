import { expect, it } from 'vitest'
import { daysInPeriod, tokensFor } from './calcToken'

it('menghitung token sebulan dibulatkan ke atas', () => {
  const days = daysInPeriod('2026-12')
  expect(days).toBe(31)
  expect(tokensFor(2, 1, 'hari', days)).toBe(62)
  expect(tokensFor(3, 1, 'minggu', days)).toBe(14)
  expect(tokensFor(1, 2, 'minggu', days)).toBe(3)
  expect(tokensFor(1, 1, 'bulan', days)).toBe(1)
  expect(tokensFor(0, 1, 'hari', days)).toBe(0)
})