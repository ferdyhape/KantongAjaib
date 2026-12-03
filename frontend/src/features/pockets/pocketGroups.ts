import type { IconName } from '@/components/Icon'

/** The old URL /kantong/:kind uses Indonesian terms; map them to the new values so saved links keep working. */
const LEGACY_KIND: Record<string, string> = { utama: 'main', sisa: 'leftover', tekor: 'shortfall' }
export const normalizeKind = (kind: string) => LEGACY_KIND[kind] ?? kind

/** The title and note of each group are in the catalog: `pockets.groups.<group>.title|note`. */
export const groups = {
  main: { icon: 'wallet' },
  token: { icon: 'tag' },
  leftover: { icon: 'coin' },
  shortfall: { icon: 'alert' },
} as const satisfies Record<string, { icon: IconName }>
