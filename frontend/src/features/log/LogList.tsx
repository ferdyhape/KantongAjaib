import { useQuery } from '@tanstack/react-query'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { fetchLogPage, fetchPocketLogs, type PocketLogRow } from '@/api/api'
import Icon, { type IconName } from '@/components/Icon'
import { rp } from '@/lib/money'
import { PocketListSkeleton } from '@/components/Skeletons'
import { categoryPalette, tone } from '@/lib/theme'
import { EmptyState, ErrorState } from '@/components/ui'

export const eventLabel: Record<string, string> = {
  opening_balance: 'Saldo awal',
  transfer: 'Pindah dana',
  allotment: 'Jatah bulanan',
  use_token: 'Pakai token',
  change: 'Kembalian',
  income: 'Pemasukan',
  expense: 'Pengeluaran',
  shortfall_close: 'Tutup kekurangan',
  repayment: 'Pengembalian pinjaman',
  reversal: 'Pembatalan',
}

/** API sudah menormalkan event; peta ini hanya jaring pengaman bila ada nilai lama (D2=A) yang lolos. */
const legacyEvent: Record<string, string> = {
  saldo_awal: 'opening_balance', pindah: 'transfer', jatah: 'allotment', pakai_token: 'use_token', kembalian: 'change',
  masuk: 'income', keluar: 'expense', tutup_kekurangan: 'shortfall_close', pengembalian: 'repayment', pembalik: 'reversal',
}

export const normalizeEvent = (e: string) => legacyEvent[e] ?? e

const eventIcon: Record<string, IconName> = { transfer: 'swap', income: 'coin', expense: 'up', reversal: 'swap' }

/** Bagian "Mutasi terakhir" satu kantong, dengan tautan ke Log lengkap yang sudah tersaring. */
export function PocketLogSection({ pocketId, kind, limit = 3, title = 'Mutasi terakhir' }: { pocketId?: number; kind?: string; limit?: number; title?: string }) {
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
        <h2 id={`h-log-${kind ?? pocketId}`}>{title}</h2>
        {pocketId !== undefined && <Link to={`/log?pocket_id=${pocketId}`}>Lihat semua</Link>}
        {byKind && <Link to={`/log?kind=${kind}`}>Lihat semua</Link>}
      </div>
      {(!byKind && pocketId === undefined) || logs.isPending ? (
        <PocketListSkeleton />
      ) : logs.isError ? (
        <ErrorState onRetry={() => logs.refetch()} retrying={logs.isFetching} title="Mutasi gagal dimuat" />
      ) : items.length === 0 ? (
        <EmptyState compact icon="clock" title="Belum ada mutasi" hint="Setiap dana masuk dan keluar kantong ini tercatat di sini." />
      ) : (
        <LogList items={items} />
      )}
    </section>
  )
}

const dayOf = (iso: string) => new Date(iso).toLocaleDateString('sv-SE')
const dayHead = (d: string) => {
  const diff = Math.round((new Date(new Date().toLocaleDateString('sv-SE')).getTime() - new Date(d).getTime()) / 86400000)
  if (diff === 0) return 'Hari ini'
  if (diff === 1) return 'Kemarin'
  return new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
}
const hour = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':')

/** Mutasi kantong per hari. Judul = arah perpindahan; dilihat dari satu kantong, nominal diberi tanda + atau -. */
export default function LogList({ items, grouped = true }: { items: PocketLogRow[]; grouped?: boolean }) {
  return (
    <div className="stagger">
      {items.map((l, n) => {
        const inn = l.direction === 'in'
        const day = dayOf(l.occurred_at)
        const newDay = grouped && (n === 0 || dayOf(items[n - 1].occurred_at) !== day)
        const route = l.from_name && l.to_name ? `${l.from_name} → ${l.to_name}` : l.to_name ? `Ke ${l.to_name}` : l.from_name ? `Dari ${l.from_name}` : eventLabel[normalizeEvent(l.event)] ?? l.event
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
            {newDay && <h3 className="day-head">{dayHead(day)}</h3>}
            <Link to={`/log/${l.id}`} className="trx" style={style}>{body}</Link>
          </Fragment>
        )
      })}
    </div>
  )
}