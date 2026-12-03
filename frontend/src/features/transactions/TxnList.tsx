import { useQuery } from '@tanstack/react-query'
import { Fragment } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import type { ShellContext } from '@/app/Shell'
import { fetchTransactions, type Txn } from '@/api/api'
import Icon, { type IconName } from '@/components/Icon'
import { TxnListSkeleton } from '@/components/Skeletons'
import { Chip, EmptyState } from '@/components/ui'
import { rp } from '@/lib/money'
import { tone, tokenPalette } from '@/lib/theme'


const look: Record<Txn['type'], { icon: IconName; color: string; sign: -1 | 1 }> = {
  token: { icon: 'tag', color: 'var(--accent)', sign: -1 },
  expense: { icon: 'up', color: 'var(--bad)', sign: -1 },
  income: { icon: 'coin', color: 'var(--good)', sign: 1 },
  transfer: { icon: 'swap', color: 'var(--accent)', sign: -1 },
}

const dayHead = (d: string) => {
  const diff = Math.round((new Date(new Date().toLocaleDateString('sv-SE')).getTime() - new Date(d).getTime()) / 86400000)
  if (diff === 0) return 'Hari ini'
  if (diff === 1) return 'Kemarin'
  return new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function TxnList({ items }: { items: Txn[] }) {
  return (
    <div className="stagger">
      {items.map((t, n) => {
        const v = look[t.type]
        const newDay = n === 0 || items[n - 1].occurred_on !== t.occurred_on
        return (
          <Fragment key={t.id}>
          {newDay && <h3 className="day-head">{dayHead(t.occurred_on)}</h3>}
          <Link to={`/history/${t.id}`} className="trx" style={{ ...tone(t.type === 'token' && t.need_id ? tokenPalette[t.need_id % tokenPalette.length] : v.color), '--i': n } as React.CSSProperties} data-reversed={t.reversed_at ? '' : undefined}>
            <span className="ic"><Icon name={v.icon} /></span>
            <span className="trx-main">
              <span className="trx-title">{t.title}</span>
              {t.reversed_at && <small><Chip tone="warn">Dibatalkan</Chip></small>}
            </span>
            <span className={v.sign > 0 ? 'trx-amt income' : 'trx-amt'}>{v.sign > 0 ? '+' : '-'}{rp(t.type === 'token' ? t.paid : t.amount)}</span>
          </Link>
          </Fragment>
        )
      })}
    </div>
  )
}

export function Empty() {
  const { openRecord } = useOutletContext<ShellContext>()
  return (
    <EmptyState icon="clock" title="Belum ada transaksi" hint="Catat pemasukan atau pengeluaran pertamamu.">
      <button type="button" className="btn" onClick={() => openRecord()}>Catat transaksi</button>
    </EmptyState>
  )
}

export function SkeletonRows() {
  return <TxnListSkeleton />
}

export default function RecentTransactions() {
  const { data, isPending } = useQuery({ queryKey: ['transactions'], queryFn: fetchTransactions })
  const all = Array.isArray(data) ? data : []

  if (isPending) return <SkeletonRows />
  if (all.length === 0) return <Empty />

  return (
    <>
      <TxnList items={all.slice(0, 5)} />
      {all.length > 5 && (
        <Link to="/history" className="btn wide soft">Lihat semua riwayat<Icon name="chev" /></Link>
      )}
    </>
  )
}