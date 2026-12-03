import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError, closePeriod, fetchClosingPreview } from '@/api/api'
import Icon from '@/components/Icon'
import PeriodSummary, { BalanceRows } from './PeriodSummary'
import { Amt, EmptyState, ErrorState, PageTitle, Switch, TextField } from '@/components/ui'
import { dayLabel as fullDate } from '@/lib/format'
import { periodLabel, rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'
import { PeriodCloseSkeleton } from '@/components/Skeletons'

const dayLabel = (iso: string) => fullDate(iso, { year: true })

export default function PeriodClosePage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const query = useQuery({ queryKey: ['closing-preview'], queryFn: fetchClosingPreview })
  const [split, setSplit] = useState<Record<number, string>>({})
  const [accept, setAccept] = useState(false)

  const done = useMutation({
    meta: { success: t('period.closed') },
    mutationFn: closePeriod,
    onSuccess: () => {
      qc.invalidateQueries()
      navigate('/period-history')
    },
  })

  const p = query.data
  if (!p) {
    return (
      <>
        <PageTitle title={t('period.closeTitle')} hint={t('period.closeHint')} />
        {query.isError ? <ErrorState onRetry={() => query.refetch()} retrying={query.isFetching} /> : <PeriodCloseSkeleton />}
      </>
    )
  }
  if (!p.target) {
    return (
      <>
        <PageTitle title={t('period.closeTitle')} hint={t('period.closeHint')} />
        <EmptyState icon="lock" title={t('period.nothingToClose')}>
          <Link to="/period-history" className="btn soft">{t('period.seeHistory')}<Icon name="chev" /></Link>
        </EmptyState>
      </>
    )
  }

  const unpaid = p.unpaid_token_bills ?? []
  const splittable = Number(p.main?.splittable ?? 0)
  const chosen = Object.values(split).reduce((sum, v) => sum + (Number(v) || 0), 0)
  const over = chosen > splittable + 0.005
  const blocked = !p.target.closable || over || (unpaid.length > 0 && !accept)
  const errors = done.error instanceof ApiError ? done.error.errors : {}

  return (
    <>
      <PageTitle title={t('period.closeTitle')} hint={t('period.closeHint')} />
      {p.summary && <PeriodSummary s={p.summary} balanceHref="/period-close/balance" />}

      <section aria-labelledby="h-leftover" className="section-group">
        <div className="sec-head"><h2 id="h-leftover">{t('period.leftoverHead')}</h2></div>
        {p.leftover && p.leftover.length > 0 ? (
          <ul className="rows">
            {p.leftover.map((l) => (
              <li key={l.pocket_id} className="row" style={tone(categoryPalette[0])}>
                <span className="tile-ic"><Icon name="restore" /></span>
                <span className="row-main"><strong>{l.name}</strong></span>
                <b className="row-amt">{rp(l.amount)}</b>
              </li>
            ))}
          </ul>
        ) : (
          <p className="hint">{t('period.noLeftover')}</p>
        )}
      </section>

      {unpaid.length > 0 && (
        <section aria-labelledby="h-unpaid" className="section-group">
          <div className="sec-head"><h2 id="h-unpaid">{t('period.unpaidHead')}</h2></div>
          <ul className="rows">
            {unpaid.map((b) => (
              <li key={b.need_id} className="row" style={tone(categoryPalette[2])}>
                <span className="tile-ic"><Icon name="calendar" /></span>
                <span className="row-main"><strong>{b.name}</strong></span>
                <span className="row-val">{dayLabel(b.due_on)}</span>
              </li>
            ))}
          </ul>
          <p className="hint"><Trans i18nKey="period.payFirst" components={{ pay: <Link to="/bills" /> }} /></p>
          <Switch label={t('period.continueUnpaid')} checked={accept} onChange={setAccept} />
        </section>
      )}

      <section aria-labelledby="h-main" className="section-group">
        <div className="sec-head"><h2 id="h-main">{t('period.mainLeft')}</h2></div>
        <p className="hint">
          {t('period.splittable', { amount: rp(splittable) })}
        </p>
        {(p.split_targets ?? []).map((st) => (
          <TextField
            key={st.id}
            label={t('period.toPocket', { name: st.name })}
            prefix="Rp"
            value={split[st.id] ?? ''}
            maxAmount={Math.max(0, splittable - chosen + (Number(split[st.id]) || 0))}
            fill={splittable - chosen + (Number(split[st.id]) || 0) >= 1 ? { label: t('period.allLeft'), value: Math.floor(splittable - chosen + (Number(split[st.id]) || 0)) } : undefined}
            onChange={(e) => setSplit({ ...split, [st.id]: e.target.value })}
            error={over ? t('period.overMain') : errors.main_split?.[0]}
          />
        ))}
        {(p.split_targets ?? []).length > 1 && splittable > 0 && (
          <div className="quick-amt">
            <button type="button" className="chip-btn" onClick={() => {
              const ts = p.split_targets ?? []
              const each = Math.floor(splittable / ts.length)
              setSplit(Object.fromEntries(ts.map((st) => [st.id, String(each)])))
            }}>{t('period.splitEvenly')}</button>
          </div>
        )}
      </section>

      {p.leftover_suggestion && (
        <p className="hint">
          <Trans i18nKey="period.leftoverSuggestion" values={{ balance: rp(p.leftover_suggestion.balance) }} components={{ threshold: <Amt v={p.leftover_suggestion.threshold} /> }} />
        </p>
      )}

      {!p.target.closable && (
        <p className="hint">{t('period.notYetClosable', { period: periodLabel(p.target.period), date: dayLabel(p.target.ends_on) })}</p>
      )}
      {done.error && !Object.keys(errors).length && <p className="error" role="alert">{done.error.message}</p>}
      {errors.accept_unpaid && <p className="error" role="alert">{errors.accept_unpaid[0]}</p>}
      {errors.period && <p className="error" role="alert">{errors.period[0]}</p>}
      <button
        className="btn wide"
        type="button"
        aria-busy={done.isPending}
        disabled={blocked || done.isPending}
        onClick={() =>
          done.mutate({
            accept_unpaid: accept,
            main_split: Object.entries(split).filter(([, v]) => Number(v) > 0).map(([id, amount]) => ({ pocket_id: Number(id), amount })),
          })
        }
      >
        {t('period.closeMonth', { period: periodLabel(p.target.period) })}
      </button>
      <p className="hint">{t('period.irreversible')}</p>
    </>
  )
}

export function PeriodCloseBalance() {
  const { t } = useTranslation()
  const { data } = useQuery({ queryKey: ['closing-preview'], queryFn: fetchClosingPreview })
  if (!data) return <PeriodCloseSkeleton />
  return (
    <>
      <PageTitle title={t('period.balanceTitle')} />
      <div className="sec-head"><h2>{data.target ? t('period.balanceOf', { period: periodLabel(data.target.period) }) : t('period.balanceTitle')}</h2></div>
      {data.summary && <BalanceRows pockets={data.summary.pockets} showOpening />}
    </>
  )
}
