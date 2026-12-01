export type CalcUnit = 'hari' | 'minggu' | 'bulan'

export const daysInPeriod = (period: string) => {
  const [y, m] = period.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

/** Token sebulan dari "kali" pemakaian tiap "setiap" satuan, dibulatkan ke atas. */
export function tokensFor(kali: number, setiap: number, unit: CalcUnit, days: number) {
  if (!(kali > 0) || !(setiap > 0) || !(days > 0)) return 0
  const span = setiap * (unit === 'hari' ? 1 : unit === 'minggu' ? 7 : days)
  return Math.ceil(Math.round((kali * days * 1000) / span) / 1000)
}