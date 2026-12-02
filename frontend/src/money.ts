/** Format rupiah dengan titik ribuan; nilai kosong atau tidak valid tampil Rp 0, tidak pernah NaN. */
export const rp = (v: string | number | null | undefined) => {
  const n = Number(v)
  return `Rp ${(Number.isFinite(n) ? n : 0).toLocaleString('id-ID')}`
}

export const periodLabel = (key: string) => {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
}

/** Ringkasan nominal sekunder (Rb, Jt, M); satu desimal, tanpa nol di belakang. Hanya untuk angka pendukung, bukan yang dihitung atau dibayar. */
export const rpShort = (v: string | number | null | undefined) => {
  const n = Number(v)
  const x = Number.isFinite(n) ? n : 0
  const a = Math.abs(x)
  const fmt = (d: number, u: string) => `${(Math.round((a / d) * 10) / 10).toLocaleString('id-ID')}\u00a0${u}`
  let body: string
  if (a < 1000) body = a.toLocaleString('id-ID')
  else if (Math.round(a / 100) / 10 < 1000) body = fmt(1e3, 'rb')
  else if (Math.round(a / 1e5) / 10 < 1000) body = fmt(1e6, 'jt')
  else body = fmt(1e9, 'M')
  return `${x < 0 ? '-' : ''}Rp\u00a0${body}`
}