import { useState } from 'react'

// Setiap pilihan dipasang sebagai atribut data-* pada <html>; nilai bawaan tidak memasang atribut.
// Disimpan di localStorage per perangkat (Keputusan #97).

type Option = { id: string; label: string; family?: string; hue?: number }

export const GROUPS = {
  font: {
    label: 'Font',
    default: 'poppins',
    options: [
      { id: 'poppins', label: 'Poppins', family: "'Poppins'" },
      { id: 'outfit', label: 'Outfit', family: "'Outfit Variable'" },
      { id: 'jakarta', label: 'Plus Jakarta Sans', family: "'Plus Jakarta Sans Variable'" },
      { id: 'dmsans', label: 'DM Sans', family: "'DM Sans Variable'" },
      { id: 'inter', label: 'Inter', family: "'Inter Variable'" },
      { id: 'manrope', label: 'Manrope', family: "'Manrope Variable'" },
      { id: 'lexend', label: 'Lexend', family: "'Lexend Variable'" },
      { id: 'nunito', label: 'Nunito', family: "'Nunito Variable'" },
      { id: 'atkinson', label: 'Atkinson (mudah dibaca)', family: "'Atkinson Hyperlegible'" },
      { id: 'system', label: 'Sistem', family: 'system-ui' },
    ] as Option[],
  },
  size: {
    label: 'Ukuran teks',
    default: 'normal',
    options: [
      { id: 'kecil', label: 'Kecil' },
      { id: 'normal', label: 'Normal' },
      { id: 'besar', label: 'Besar' },
      { id: 'sangat-besar', label: 'Sangat besar' },
    ] as Option[],
  },
  density: {
    label: 'Kepadatan',
    default: 'normal',
    options: [
      { id: 'rapat', label: 'Rapat' },
      { id: 'normal', label: 'Normal' },
      { id: 'lega', label: 'Lega' },
    ] as Option[],
  },
  radius: {
    label: 'Sudut',
    default: 'normal',
    options: [
      { id: 'tajam', label: 'Tajam' },
      { id: 'normal', label: 'Normal' },
      { id: 'bulat', label: 'Bulat' },
    ] as Option[],
  },
  accent: {
    label: 'Warna aksen',
    default: 'indigo',
    options: [
      { id: 'indigo', label: 'Indigo', hue: 275 },
      { id: 'biru', label: 'Biru', hue: 250 },
      { id: 'ungu', label: 'Ungu', hue: 312 },
      { id: 'hijau', label: 'Hijau', hue: 160 },
      { id: 'teal', label: 'Teal', hue: 200 },
      { id: 'merah-muda', label: 'Merah muda', hue: 355 },
    ] as Option[],
  },
  motion: {
    label: 'Gerakan',
    default: 'normal',
    options: [
      { id: 'normal', label: 'Normal' },
      { id: 'kurang', label: 'Kurangi' },
    ] as Option[],
  },
}

export type GroupKey = keyof typeof GROUPS
export type Appearance = Record<GroupKey, string>

const KEY = 'kantong-appearance'
const keys = Object.keys(GROUPS) as GroupKey[]

function defaults(): Appearance {
  return Object.fromEntries(keys.map((k) => [k, GROUPS[k].default])) as Appearance
}

function stored(): Appearance {
  const result = defaults()
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>
    for (const k of keys) {
      const v = raw[k]
      if (typeof v === 'string' && GROUPS[k].options.some((o) => o.id === v)) result[k] = v
    }
  } catch {
    // simpanan rusak: pakai bawaan
  }
  return result
}

function apply(a: Appearance) {
  const root = document.documentElement
  for (const k of keys) {
    if (a[k] === GROUPS[k].default) root.removeAttribute(`data-${k}`)
    else root.setAttribute(`data-${k}`, a[k])
  }
}

function save(a: Appearance) {
  const changed = Object.fromEntries(keys.filter((k) => a[k] !== GROUPS[k].default).map((k) => [k, a[k]]))
  if (Object.keys(changed).length === 0) localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, JSON.stringify(changed))
}

export function applyStoredAppearance() {
  apply(stored())
}

export function useAppearance() {
  const [value, setValue] = useState<Appearance>(stored)

  function set(key: GroupKey, id: string) {
    const next = { ...value, [key]: id }
    setValue(next)
    apply(next)
    save(next)
  }

  function reset() {
    const next = defaults()
    setValue(next)
    apply(next)
    save(next)
  }

  return { value, set, reset }
}
