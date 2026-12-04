import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import { ApiError, fetchNeeds, fetchTransaction, reverseTransaction, type Txn } from '@/api/api'
import type { ShellContext } from '@/app/Shell'
import type { RecordPreset } from './RecordSheet'
import Icon from '@/components/Icon'
import { useToast } from '@/components/Toast'
import { Chip, EmptyState, ErrorState } from '@/components/ui'
import { rp } from '@/lib/money'
import { dayLabel } from '@/lib/format'
import { useTranslation } from 'react-i18next'
import { TransactionDetailSkeleton } from '@/components/Skeletons'

/** Prefill for the Record sheet for "Record again" (S07): type, need/category, amount, note; the date is always today. */
const TYPE_KEY: Record<string, string> = { income: 'income', expense: 'expense', token: 'token', transfer: 'transfer' }

function again(t: Txn): RecordPreset | null {
  if (t.reversed_at) return null
  const note = t.note ?? undefined
  if (t.type === 'token' && t.need_id) return { kind: 'token', needId: t.need_id, tokens: t.tokens || 1, note }
  if ((t.type === 'income' || t.type === 'expense') && !t.need_id) {
    return { kind: t.type, amount: String(Number(t.amount)), categoryId: t.category_id ?? undefined, note }
  }
  return null
}

const dateLabel = (d: string) => dayLabel(d, { weekday: true, year: true })

export default function TransactionDetailPage() {
  const { t } = useTranslation()
  const id = Number(useParams().id)
  const { openRecord } = useOutletContext<ShellContext>()
  const qc = useQueryClient()
  const toast = useToast()
  const tx = useQuery({ queryKey: ['transactions', 'one', id], queryFn: () => fetchTransaction(id) })
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const cancel = useMutation({
    meta: { success: t('txn.cancelled') },
    mutationFn: () => reverseTransaction(id),
    onSuccess: () => {
      for (const key of ['pockets', 'transactions', 'loans', 'bills']) qc.invalidateQueries({ queryKey: [key] })
    },
  })

  if (tx.isError) {
    const missing = tx.error instanceof ApiError && tx.error.status === 404
    return missing ? (
      <EmptyState icon="clock" title={t('txn.notFoundTitle')} hint={t('txn.notFoundHint')}>
        <Link to="/history" className="btn soft">{t('txn.backToHistory')}<Icon name="chev" /></Link>
      </EmptyState>
    ) : (
      <ErrorState onRetry={() => tx.refetch()} retrying={tx.isFetching} />
    )
  }
  if (!tx.data || needs.isPending) return <TransactionDetailSkeleton />
  const x = tx.data
  const need = needs.data?.find((n) => n.id === x.need_id)
  const share = async () => {
    const amount = rp(x.type === 'token' ? x.paid : x.amount)
    const date = dateLabel(x.occurred_on)
    const text = need ? t('txn.shareWithNeed', { title: x.title, amount, date, need: need.name }) : t('txn.share', { title: x.title, amount, date })
    try {
      if (navigator.share) await navigator.share({ title: x.title, text })
      else { await navigator.clipboard.writeText(text); toast({ text: t('txn.copied') }) }
    } catch { /* dibatalkan pengguna */ }
  }

  return (
    <>
      <section className="balance" aria-label={t('txn.summary')}>
        <div>
          <p className="lbl">{x.backdated ? t('txn.dateBackdated', { date: dateLabel(x.occurred_on) }) : dateLabel(x.occurred_on)}</p>
          <h1 className="amt">{rp(x.type === 'token' ? x.paid : x.amount)}</h1>
          <p className="hint">{x.title}{x.reversed_at && <> <Chip tone="warn">{t('txn.reversed')}</Chip></>}</p>
        </div>
      </section>
      <section aria-labelledby="h-details" className="section-group">
        <div className="sec-head"><h2 id="h-details">{t('txn.details')}</h2></div>
        <dl className="detail">
          <dt>{t('txn.kind')}</dt><dd>{TYPE_KEY[x.type] ? t(`txn.type.${TYPE_KEY[x.type]}`) : x.type}</dd>
          <dt>{t('txn.paid')}</dt><dd>{rp(x.paid)}</dd>
          {Number(x.change) > 0 && (<><dt>{t('txn.change')}</dt><dd>{rp(x.change)}</dd></>)}
          {Number(x.shortfall) > 0 && (<><dt>{t('txn.covered')}</dt><dd>{rp(x.shortfall)}</dd></>)}
          {x.note && (<><dt>{t('txn.note')}</dt><dd>{x.note}</dd></>)}
          {need && (<><dt>{t('nav.needs')}</dt><dd><Link to={`/needs/${need.id}`}>{need.name}</Link></dd></>)}
        </dl>
      </section>
      {cancel.error && <p className="error" role="alert">{cancel.error.message}</p>}
      <div className="detail-actions">
        {again(x) && (
          <button className="btn wide" type="button" onClick={() => openRecord(again(x)!)}>
            {t('txn.again')}
          </button>
        )}
        <button className="btn wide soft" type="button" onClick={share}>
          {t('txn.shareBtn')}
        </button>
        {x.reversed_at ? (
          <p className="hint">{t('txn.alreadyCancelled')}</p>
        ) : (
          <button className="btn wide soft" type="button" aria-busy={cancel.isPending} disabled={cancel.isPending} onClick={() => cancel.mutate()}>
            {t('txn.cancel')}
          </button>
        )}
      </div>
    </>
  )
}
