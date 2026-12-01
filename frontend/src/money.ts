/** Format rupiah dengan titik ribuan; nilai kosong atau tidak valid tampil Rp 0, tidak pernah NaN. */
export const rp = (v: string | number | null | undefined) => {
  const n = Number(v)
  return `Rp ${(Number.isFinite(n) ? n : 0).toLocaleString('id-ID')}`
}
