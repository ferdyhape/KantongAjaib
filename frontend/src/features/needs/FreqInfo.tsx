import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import type { FreqBody, Need } from '@/api/api'
import { Chip } from '@/components/ui'

export type FreqUnit = 'day' | 'week' | 'month'

/** "2× per 3 hari": the unit follows the quantity (`freq.unit.<unit>` with plural). */
export const freqLabel = (t: TFunction, times: number, every: number, unit: string) =>
  t(every > 1 ? 'freq.labelEvery' : 'freq.labelOne', { times, every, unit: t(`freq.unit.${unit}`, { count: every, defaultValue: unit }) })

/** Reminder from an allotment item (null if not set) in calculator input form. */
export const freqOfItem = (i: { freq_times?: number | null; freq_every?: number | null; freq_unit?: FreqUnit | null }) =>
  i.freq_times && i.freq_unit ? { times: i.freq_times, every: i.freq_every ?? 1, unit: i.freq_unit } : null

export const noFreq: FreqBody = { freq_times: null, freq_every: null, freq_unit: null }

/** Usage status in the frequency window; null if no reminder is set. */
export function freqStatus(t: TFunction, n: Need) {
  if (!n.freq_times || !n.freq_unit || n.freq_used == null) return null
  const every = n.freq_every ?? 1
  const span = every * (n.freq_unit === 'day' ? 1 : n.freq_unit === 'week' ? 7 : 30)
  const window = span === 1 ? t('freq.today') : t('freq.lastDays', { count: span })
  const used = n.freq_used
  const done = used >= n.freq_times
  const text = t('freq.status', { state: done ? t('freq.done') : t('freq.left', { count: n.freq_times - used }), used, times: n.freq_times, window })
  return { used, times: n.freq_times, done, window, text, label: freqLabel(t, n.freq_times, every, n.freq_unit) }
}

/** Plain-text version for list rows; a chip only for statuses that need to stand out (used up). */
export function FreqNote({ need }: { need: Need }) {
  const { t } = useTranslation()
  const s = freqStatus(t, need)
  if (!s) return null
  return <span className={s.done ? 'freq-note done' : 'freq-note'}>{s.text}</span>
}

export function FreqChip({ need }: { need: Need }) {
  const { t } = useTranslation()
  const s = freqStatus(t, need)
  if (!s) return null
  return <Chip tone={s.done ? 'warn' : s.used > 0 ? 'accent' : 'neutral'}>{s.text}</Chip>
}
