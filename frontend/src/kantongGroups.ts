import type { IconName } from './Icon'

export const groups = {
  utama: { title: 'Dompet Utama', icon: 'wallet', note: 'Tempat gaji masuk. Jatah token dipindahkan dari sini.' },
  token: { title: 'Kantong Token', icon: 'tag', note: 'Satu kantong per kebutuhan, berisi token × nilainya.' },
  sisa: { title: 'Kantong Sisa', icon: 'coin', note: 'Menampung kembalian dan sisa akhir bulan. Bisa ditarik.' },
  tekor: { title: 'Kantong Tekor', icon: 'alert', note: 'Anggaran khusus untuk menutup token yang kurang.' },
} as const satisfies Record<string, { title: string; icon: IconName; note: string }>
