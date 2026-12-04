import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { fetchBills, fetchNeeds, fetchPockets, fetchTransactionsPage } from '@/api/api'
import Icon from '@/components/Icon'
import { PocketLogSection } from '@/features/log/LogList'
import { Chip, EmptyState, ErrorState } from '@/components/ui'
import { TxnList } from '@/features/transactions/TxnList'
import { dayLabel } from '@/lib/format'
import { rp } from '@/lib/money'
import { NeedDetailSkeleton } from '@/components/Skeletons'
import { FreqChip, freqStatus } from './FreqInfo'

export default function NeedDetailPage() {
  const { t } = useTranslation()
  const id = Number(useParams().id)
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const bills = useQuery({ queryKey: ['bills'], queryFn: fetchBills })
  const txns = useQuery({ queryKey: ['transactions', 'page', 1, { need_id: id }], queryFn: () => fetchTransactionsPage(1, { need_id: id }) })

  if (needs.isPending || txns.isPending || pockets.isPending || bills.isPending) return <NeedDetailSkeleton />
  if (needs.isError) return <ErrorState onRetry={() => needs.refetch()} retrying={needs.isFetching} />
  const need = needs.data?.find((n) => n.id === id)
  if (!need) {
    return (
      <EmptyState icon="tag" title={t('needs.detail.notFoundTitle')} hint={t('needs.detail.notFoundHint')}>
        <Link to="/needs" className="btn soft">{t('bills.manageNeeds')}<Icon name="chev" /></Link>
      </EmptyState>
    )
  }

  const pocket = pockets.data?.find((p) => p.kind === 'token' && p.name === need.name && !p.archived)
  const bill = bills.data?.bills.find((b) => b.need_id === id)
  const freq = freqStatus(t, need)
  const items = Array.isArray(txns.data?.data) ? txns.data.data : []

  return (
    <>
      <section className="balance" aria-label={need.name}>
        <div>
          <p className="lbl">{need.name}</p>
          <h1 className="amt">{rp(pocket ? pocket.balance : need.token_value)}</h1>
          <p className="hint">{pocket ? t('needs.detail.pocketBalance', { value: rp(need.token_value) }) : t('needs.detail.tokenIs', { value: rp(need.token_value) })}</p>
        </div>
        <div className="acts">
          <Link to="/allotment" className="act"><i><Icon name="wallet" /></i>{t('nav.allotment')}</Link>
          <Link to="/needs" className="act"><i><Icon name="gear" /></i>{t('needs.detail.manage')}</Link>
        </div>
      </section>

      <section aria-labelledby="h-info" className="section-group">
        <div className="sec-head"><h2 id="h-info">{t('log.detail.details')}</h2></div>
        <dl className="detail">
          <dt>{t('log.kindLabel')}</dt><dd>{need.type === 'fixed' ? t('needs.detail.fixedCost') : t('needs.form.flexible')}</dd>
          {need.pay_method && (<><dt>{t('needs.detail.payment')}</dt><dd>{need.pay_method === 'direct' ? t('needs.form.direct') : t('needs.form.viaToken')}</dd></>)}
          {need.estimate && (<><dt>{t('needs.detail.estimate')}</dt><dd>{rp(need.estimate)}</dd></>)}
          {freq && (
            <>
              <dt>{t('needs.detail.frequency')}</dt>
              <dd className="stack">
                <span>{freq.label}</span>
                <FreqChip need={need} />
              </dd>
            </>
          )}
          {bill && (
            <>
              <dt>{t('nav.bills')}</dt>
              <dd className="stack">
                <Link to={bill.paid ? '/bills' : `/bills?pay=${bill.need_id}`}>{bill.paid ? t('bills.paidOn', { date: bill.paid_on ? dayLabel(bill.paid_on) : '' }) : t('bills.dueOn', { date: dayLabel(bill.due_on) })}</Link>
                <Chip tone={bill.paid ? 'accent' : bill.days_left < 0 ? 'bad' : 'warn'}>{bill.paid ? t('bills.paid') : bill.days_left < 0 ? t('bills.late') : t('needs.detail.notYet')}</Chip>
              </dd>
            </>
          )}
        </dl>
      </section>

      <section aria-labelledby="h-trx" className="section-group">
        <div className="sec-head"><h2 id="h-trx">{t('needs.detail.lastTxns')}</h2></div>
        {txns.isError ? (
          <ErrorState onRetry={() => txns.refetch()} retrying={txns.isFetching} title={t('needs.detail.txnsFailed')} />
        ) : items.length === 0 ? (
          <EmptyState compact icon="clock" title={t('needs.detail.noTxns')} hint={t('needs.detail.noTxnsHint')} />
        ) : (
          <TxnList items={items.slice(0, 4)} />
        )}
        {items.length > 0 && <Link to={`/history?need_id=${id}`} className="btn wide soft">{t('common.seeAll')}<Icon name="chev" /></Link>}
      </section>

      {pocket && <PocketLogSection pocketId={pocket.id} title={t('needs.detail.pocketLog')} />}
    </>
  )
}
