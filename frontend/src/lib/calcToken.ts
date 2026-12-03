export type CalcUnit = 'day' | 'week' | 'month'

export const daysInPeriod = (period: string) => {
  const [y, m] = period.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

/** Token sebulan dari "kali" pemakaian tiap "setiap" satuan, dibulatkan ke atas. */
export function tokensFor(times: number, every: number, unit: CalcUnit, days: number) {
  if (!(times > 0) || !(every > 0) || !(days > 0)) return 0
  const span = every * (unit === 'day' ? 1 : unit === 'week' ? 7 : days)
  return Math.ceil(Math.round((times * days * 1000) / span) / 1000)
}