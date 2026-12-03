import type { FreqBody, Need } from '@/api/api'
import { Chip } from '@/components/ui'

export type FreqUnit = 'day' | 'week' | 'month'

const UNIT_LABEL: Record<string, string> = { day: 'hari', week: 'minggu', month: 'bulan' }

export const freqLabel = (times: number, every: number, unit: string) => `${times}× per ${every > 1 ? `${every} ` : ''}${UNIT_LABEL[unit] ?? unit}`

/** Pengingat dari butir jatah (null bila tidak diatur) dalam bentuk isian kalkulator. */
export const freqOfItem = (i: { freq_times?: number | null; freq_every?: number | null; freq_unit?: FreqUnit | null }) =>
  i.freq_times && i.freq_unit ? { times: i.freq_times, every: i.freq_every ?? 1, unit: i.freq_unit } : null

export const noFreq: FreqBody = { freq_times: null, freq_every: null, freq_unit: null }

/** Status pemakaian di jendela frekuensi; null bila pengingat tidak diatur. */
export function freqStatus(n: Need) {
  if (!n.freq_times || !n.freq_unit || n.freq_used == null) return null
  const every = n.freq_every ?? 1
  const span = every * (n.freq_unit === 'day' ? 1 : n.freq_unit === 'week' ? 7 : 30)
  const window = span === 1 ? 'hari ini' : `${span} hari terakhir`
  const used = n.freq_used
  return { used, times: n.freq_times, done: used >= n.freq_times, window, label: freqLabel(n.freq_times, every, n.freq_unit) }
}

/** Versi teks polos untuk baris daftar; chip hanya untuk status yang perlu menonjol (habis). */
export function FreqNote({ need }: { need: Need }) {
  const s = freqStatus(need)
  if (!s) return null
  return (
    <span className={s.done ? 'freq-note done' : 'freq-note'}>
      {s.done ? 'Habis' : `Sisa ${s.times - s.used}`} · {s.used}/{s.times} {s.window}
    </span>
  )
}

export function FreqChip({ need }: { need: Need }) {
  const s = freqStatus(need)
  if (!s) return null
  return (
    <Chip tone={s.done ? 'warn' : s.used > 0 ? 'accent' : 'neutral'}>
      {s.done ? 'Habis' : `Sisa ${s.times - s.used}`} · {s.used}/{s.times} {s.window}
    </Chip>
  )
}
