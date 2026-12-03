import { useQuery } from '@tanstack/react-query'
import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { Link, useOutletContext } from 'react-router-dom'
import type { ShellContext } from '@/app/Shell'
import { fetchTransactions, type Txn } from '@/api/api'
import Icon, { type IconName } from '@/components/Icon'
import { TxnListSkeleton } from '@/components/Skeletons'
import { Chip, EmptyState } from '@/components/ui'
import { rp } from '@/lib/money'
import { dayLabel } from '@/lib/format'
import { tone, tokenPalette } from '@/lib/theme'


const look: Record<Txn['type'], { icon: IconName; color: string; sign: -1 | 1 }> = {
  token: { icon: 'tag', color: 'var(--accent)', sign: -1 },
  expense: { icon: 'up', color: 'var(--bad)', sign: -1 },
  income: { icon: 'coin', color: 'var(--good)', sign: 1 },
  transfer: { icon: 'swap', color: 'var(--accent)', sign: -1 },
}

const dayHead = (t: TFunction, d: string) => {
  const diff = Math.round((new Date(new Date().toLocaleDateString('sv-SE')).getTime() - new Date(d).getTime()) / 86400000)
  if (diff === 0) return t('common.today')
  if (diff === 1) return t('common.yesterday')
  return dayLabel(d, { weekday: true })
}

export function TxnList({ items }: { items: Txn[] }) {
  const { t } = useTranslation()
  return (
    <div className="stagger">
      {items.map((tx, n) => {
        const v = look[tx.type]
        const newDay = n === 0 || items[n - 1].occurred_on !== tx.occurred_on
        return (
          <Fragment key={tx.id}>
          {newDay && <h3 className="day-head">{dayHead(t, tx.occurred_on)}</h3>}
          <Link to={`/history/${tx.id}`} className="trx" style={{ ...tone(tx.type === 'token' && tx.need_id ? tokenPalette[tx.need_id % tokenPalette.length] : v.color), '--i': n } as React.CSSProperties} data-reversed={tx.reversed_at ? '' : undefined}>
            <span className="ic"><Icon name={v.icon} /></span>
            <span className="trx-main">
              <span className="trx-title">{tx.title}</span>
              {tx.reversed_at && <small><Chip tone="warn">{t('txn.reversed')}</Chip></small>}
            </span>
            <span className={v.sign > 0 ? 'trx-amt income' : 'trx-amt'}>{v.sign > 0 ? '+' : '-'}{rp(tx.type === 'token' ? tx.paid : tx.amount)}</span>
          </Link>
          </Fragment>
        )
      })}
    </div>
  )
}

export function Empty() {
  const { t } = useTranslation()
  const { openRecord } = useOutletContext<ShellContext>()
  return (
    <EmptyState icon="clock" title={t('txn.emptyTitle')} hint={t('txn.emptyHint')}>
      <button type="button" className="btn" onClick={() => openRecord()}>{t('txn.record')}</button>
    </EmptyState>
  )
}

export function SkeletonRows() {
  return <TxnListSkeleton />
}

export default function RecentTransactions() {
  const { t } = useTranslation()
  const { data, isPending } = useQuery({ queryKey: ['transactions'], queryFn: fetchTransactions })
  const all = Array.isArray(data) ? data : []

  if (isPending) return <SkeletonRows />
  if (all.length === 0) return <Empty />

  return (
    <>
      <TxnList items={all.slice(0, 5)} />
      {all.length > 5 && (
        <Link to="/history" className="btn wide soft">{t('txn.seeAllHistory')}<Icon name="chev" /></Link>
      )}
    </>
  )
}