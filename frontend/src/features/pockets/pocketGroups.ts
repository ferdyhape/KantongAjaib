import type { IconName } from '@/components/Icon'

/** URL lama /kantong/:kind memakai istilah Indonesia; petakan ke nilai baru agar tautan tersimpan tetap jalan. */
const LEGACY_KIND: Record<string, string> = { utama: 'main', sisa: 'leftover', tekor: 'shortfall' }
export const normalizeKind = (kind: string) => LEGACY_KIND[kind] ?? kind

export const groups = {
  main: { title: 'Dompet Utama', icon: 'wallet', note: 'Tempat gaji masuk. Jatah token dipindahkan dari sini.' },
  token: { title: 'Kantong Token', icon: 'tag', note: 'Satu kantong per kebutuhan, berisi token × nilainya.' },
  leftover: { title: 'Kantong Sisa', icon: 'coin', note: 'Menampung kembalian dan sisa akhir bulan. Bisa ditarik.' },
  shortfall: { title: 'Kantong Tekor', icon: 'alert', note: 'Anggaran khusus untuk menutup token yang kurang.' },
} as const satisfies Record<string, { title: string; icon: IconName; note: string }>
