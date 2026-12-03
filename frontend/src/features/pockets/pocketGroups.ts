import type { IconName } from '@/components/Icon'

/** URL lama /kantong/:kind memakai istilah Indonesia; petakan ke nilai baru agar tautan tersimpan tetap jalan. */
const LEGACY_KIND: Record<string, string> = { utama: 'main', sisa: 'leftover', tekor: 'shortfall' }
export const normalizeKind = (kind: string) => LEGACY_KIND[kind] ?? kind

/** Judul dan catatan tiap kelompok ada di katalog: `pockets.groups.<kelompok>.title|note`. */
export const groups = {
  main: { icon: 'wallet' },
  token: { icon: 'tag' },
  leftover: { icon: 'coin' },
  shortfall: { icon: 'alert' },
} as const satisfies Record<string, { icon: IconName }>
