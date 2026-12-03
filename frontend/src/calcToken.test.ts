import { expect, it } from 'vitest'
import { daysInPeriod, tokensFor } from './calcToken'

it('menghitung token sebulan dibulatkan ke atas', () => {
  const days = daysInPeriod('2026-12')
  expect(days).toBe(31)
  expect(tokensFor(2, 1,   'day', days)).toBe(62)
    expect(tokensFor(3, 1, 'week', days)).toBe(14)
    expect(tokensFor(1, 2, 'week', days)).toBe(3)
    expect(tokensFor(1, 1, 'month', days)).toBe(1)
    expect(tokensFor(0, 1, 'day', days)).toBe(0)
})