/** Format rupiah dengan titik ribuan; nilai kosong atau tidak valid tampil Rp 0, tidak pernah NaN. */
export const rp = (v: string | number | null | undefined) => {
  const n = Number(v)
  return `Rp ${(Number.isFinite(n) ? n : 0).toLocaleString('id-ID')}`
}

export const periodLabel = (key: string) => {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
}
