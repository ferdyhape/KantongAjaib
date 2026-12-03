import { useQuery } from '@tanstack/react-query'
import { Fragment } from 'react'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { fetchLogPage, fetchPocketLogs, type PocketLogRow } from '@/api/api'
import Icon, { type IconName } from '@/components/Icon'
import { clock, dayLabel } from '@/lib/format'
import { rp } from '@/lib/money'
import { PocketListSkeleton } from '@/components/Skeletons'
import { categoryPalette, tone } from '@/lib/theme'
import { EmptyState, ErrorState } from '@/components/ui'

export const EVENT_KEYS = [
  'opening_balance', 'transfer', 'allotment', 'use_token', 'change', 'income', 'expense', 'shortfall_close', 'repayment', 'reversal',
] as const

/** Nama jenis peristiwa dari katalog (`log.events.<jenis>`); nilai tak dikenal ditampilkan apa adanya. */
export const eventName = (t: TFunction, e: string) => t(`log.events.${normalizeEvent(e)}`, { defaultValue: e })

/** API sudah menormalkan event; peta ini hanya jaring pengaman bila ada nilai lama (D2=A) yang lolos. */
const legacyEvent: Record<string, string> = {
  saldo_awal: 'opening_balance', pindah: 'transfer', jatah: 'allotment', pakai_token: 'use_token', kembalian: 'change',
  masuk: 'income', keluar: 'expense', tutup_kekurangan: 'shortfall_close', pengembalian: 'repayment', pembalik: 'reversal',
}

export const normalizeEvent = (e: string) => legacyEvent[e] ?? e

const eventIcon: Record<string, IconName> = { transfer: 'swap', income: 'coin', expense: 'up', reversal: 'swap' }

/** Bagian "Mutasi terakhir" satu kantong, dengan tautan ke Log lengkap yang sudah tersaring. */
export function PocketLogSection({ pocketId, kind, limit = 3, title }: { pocketId?: number; kind?: string; limit?: number; title?: string }) {
  const { t } = useTranslation()
  const byKind = kind !== undefined
  const logs = useQuery({
    queryKey: byKind ? ['pockets', 'log-kind', kind] : ['pockets', 'log', pocketId],
    queryFn: () => (byKind ? fetchLogPage(1, { kind }).then((r) => r.data) : fetchPocketLogs(pocketId!)),
    enabled: byKind || pocketId !== undefined,
  })
  const items = (logs.data ?? []).slice(0, limit)
  return (
    <section aria-labelledby={`h-log-${kind ?? pocketId}`} className="section-group">
      <div className="sec-head">
        <h2 id={`h-log-${kind ?? pocketId}`}>{title ?? t('log.recent')}</h2>
                {pocketId !== undefined && <Link to={`/log?pocket_id=${pocketId}`}>{t('common.seeAll')}</Link>}
                {byKind && <Link to={`/log?kind=${kind}`}>{t('common.seeAll')}</Link>}
      </div>
      {(!byKind && pocketId === undefined) || logs.isPending ? (
        <PocketListSkeleton />
      ) : logs.isError ? (
        <ErrorState onRetry={() => logs.refetch()} retrying={logs.isFetching} title={t('log.loadFailed')} />
      ) : items.length === 0 ? (
                <EmptyState compact icon="clock" title={t('log.emptyTitle')} hint={t('log.emptyHint')} />
      ) : (
        <LogList items={items} />
      )}
    </section>
  )
}

const dayOf = (iso: string) => new Date(iso).toLocaleDateString('sv-SE')
const dayHead = (t: TFunction, d: string) => {
  const diff = Math.round((new Date(new Date().toLocaleDateString('sv-SE')).getTime() - new Date(d).getTime()) / 86400000)
  if (diff === 0) return t('common.today')
  if (diff === 1) return t('common.yesterday')
  return dayLabel(d, { weekday: true })
}
const hour = (iso: string) => clock(iso).replace('.', ':')

/** Mutasi kantong per hari. Judul = arah perpindahan; dilihat dari satu kantong, nominal diberi tanda + atau -. */
export default function LogList({ items, grouped = true }: { items: PocketLogRow[]; grouped?: boolean }) {
  const { t } = useTranslation()
  return (
    <div className="stagger">
      {items.map((l, n) => {
        const inn = l.direction === 'in'
        const day = dayOf(l.occurred_at)
        const newDay = grouped && (n === 0 || dayOf(items[n - 1].occurred_at) !== day)
        const route = l.from_name && l.to_name ? `${l.from_name} → ${l.to_name}` : l.to_name ? t('log.to', { name: l.to_name }) : l.from_name ? t('log.from', { name: l.from_name }) : eventName(t, l.event)
        const color = l.direction ? (inn ? 'var(--good)' : categoryPalette[n % categoryPalette.length]) : 'var(--accent)'
        const body = (
          <>
            <span className="ic"><Icon name={eventIcon[normalizeEvent(l.event)] ?? (inn ? 'coin' : 'up')} /></span>
            <span className="trx-main">
              <span className="trx-title">{route}</span>
              <small>{hour(l.occurred_at)}</small>
            </span>
            <span className={inn ? 'trx-amt income' : 'trx-amt'}>{l.direction ? (inn ? '+' : '-') : ''}{rp(l.amount)}</span>
          </>
        )
        const style = { ...tone(color), '--i': n } as React.CSSProperties
        return (
          <Fragment key={l.id}>
            {newDay && <h3 className="day-head">{dayHead(t, day)}</h3>}
            <Link to={`/log/${l.id}`} className="trx" style={style}>{body}</Link>
          </Fragment>
        )
      })}
    </div>
  )
}