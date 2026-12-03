import { useQuery } from '@tanstack/react-query'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { fetchLogPage, fetchPocketLogs, type PocketLogRow } from './api'
import Icon, { type IconName } from './Icon'
import { rp } from './money'
import { KantongListSkeleton } from './Skeletons'
import { palet, tone } from './theme'
import { EmptyState, ErrorState } from './ui'

export const eventLabel: Record<string, string> = {
  saldo_awal: 'Saldo awal',
  pindah: 'Pindah dana',
  jatah: 'Jatah bulanan',
  pakai_token: 'Pakai token',
  kembalian: 'Kembalian',
  masuk: 'Pemasukan',
  keluar: 'Pengeluaran',
  tutup_kekurangan: 'Tutup kekurangan',
  pengembalian: 'Pengembalian pinjaman',
  pembalik: 'Pembatalan',
}

const eventIcon: Record<string, IconName> = { pindah: 'swap', masuk: 'coin', keluar: 'up', pembalik: 'swap' }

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
    <section aria-labelledby={`h-log-${kind ?? pocketId}`} className="hari">
      <div className="sec-head">
        <h2 id={`h-log-${kind ?? pocketId}`}>{title}</h2>
        {pocketId !== undefined && <Link to={`/log?pocket_id=${pocketId}`}>Lihat semua</Link>}
        {byKind && <Link to={`/log?kind=${kind}`}>Lihat semua</Link>}
      </div>
      {(!byKind && pocketId === undefined) || logs.isPending ? (
        <KantongListSkeleton />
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
        const route = l.from_name && l.to_name ? `${l.from_name} → ${l.to_name}` : l.to_name ? `Ke ${l.to_name}` : l.from_name ? `Dari ${l.from_name}` : eventLabel[l.event] ?? l.event
        const color = l.direction ? (inn ? 'var(--good)' : palet[n % palet.length]) : 'var(--accent)'
        const body = (
          <>
            <span className="ic"><Icon name={eventIcon[l.event] ?? (inn ? 'coin' : 'up')} /></span>
            <span className="ket">
              <span className="ket-title">{route}</span>
              <small>{hour(l.occurred_at)}</small>
            </span>
            <span className={inn ? 'jml masuk' : 'jml'}>{l.direction ? (inn ? '+' : '-') : ''}{rp(l.amount)}</span>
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