import i18n from 'i18next'

const MANIFEST_LINK = 'link[rel="manifest"]'
let original: string | null = null
let blobUrl: string | null = null

const absolute = (value: unknown) => (typeof value === 'string' ? new URL(value, location.origin).href : value)

/**
 * Manifest PWA per bahasa: manifest statis (bahasa cadangan, Inggris) diambil, nama, deskripsi, dan judul
 * pintasannya diganti dari katalog, lalu dipasang sebagai blob. Hanya di build produksi dan bila browser mendukung;
 * kegagalan diabaikan sehingga manifest statis tetap berlaku.
 */
export async function localizeManifest(code: string): Promise<void> {
  if (!import.meta.env.PROD || typeof document === 'undefined') return
  const link = document.querySelector<HTMLLinkElement>(MANIFEST_LINK)
  if (!link) return
  original ??= link.href
  try {
    const manifest = await (await fetch(original, { credentials: 'same-origin' })).json()
    const t = (key: string) => i18n.t(key, { lng: code })
    const localized = {
      ...manifest,
      lang: code,
      name: t('app.name'),
      short_name: t('app.name'),
      description: t('manifest.description'),
      id: absolute(manifest.id ?? manifest.start_url ?? '/'),
      start_url: absolute(manifest.start_url ?? '/'),
      scope: absolute(manifest.scope ?? '/'),
      icons: manifest.icons?.map((icon: { src: string }) => ({ ...icon, src: absolute(icon.src) })),
      shortcuts: manifest.shortcuts?.map((s: { url: string; icons?: { src: string }[] }, i: number) => ({
        ...s,
        name: t(`manifest.shortcuts.${i}.name`),
        short_name: t(`manifest.shortcuts.${i}.name`),
        description: t(`manifest.shortcuts.${i}.description`),
        url: absolute(s.url),
        icons: s.icons?.map((icon) => ({ ...icon, src: absolute(icon.src) })),
      })),
    }
    const next = URL.createObjectURL(new Blob([JSON.stringify(localized)], { type: 'application/manifest+json' }))
    link.href = next
    if (blobUrl) URL.revokeObjectURL(blobUrl)
    blobUrl = next
  } catch {
    // manifest statis tetap dipakai
  }
}
