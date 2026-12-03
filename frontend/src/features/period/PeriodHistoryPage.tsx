import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { PeriodDetailSkeleton, PeriodListSkeleton } from '@/components/Skeletons'
import { fetchClosing, fetchClosings } from '@/api/api'
import Icon from '@/components/Icon'
import { EmptyState, ErrorState, PageTitle } from '@/components/ui'
import PeriodSummary, { BalanceRows } from './PeriodSummary'
import { periodLabel, rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'

export function PeriodHistoryPage() {
  const { t } = useTranslation()
  const { data, isPending, isError, refetch, isFetching } = useQuery({ queryKey: ['closings'], queryFn: fetchClosings })
  const rows = Array.isArray(data) ? data : []

  return (
    <>
      <PageTitle title={t('period.historyTitle')} hint={t('period.historyHint')} />
      <section aria-labelledby="h-period" className="section-group">
        <div className="sec-head"><h2 id="h-period">{t('period.spendingPerClosed')}</h2></div>
        {isError && !data ? (
          <ErrorState onRetry={() => refetch()} retrying={isFetching} />
        ) : isPending ? (
          <PeriodListSkeleton />
        ) : rows.length === 0 ? (
          <EmptyState icon="clock" title={t('period.noneClosed')} hint={t('period.noneClosedHint')} />
        ) : (
          <ul className="rows">
            {rows.map((r, n) => (
              <li key={r.id}>
                <Link to={`/period-history/${r.id}`} className="link-row" style={tone(categoryPalette[n % categoryPalette.length])}>
                  <span className="tile-ic"><Icon name="calendar" /></span>
                  <span className="row-main">
                    <strong>{periodLabel(r.period)}</strong>
                  </span>
                  <b className="row-amt">{rp(r.spending_total)}</b>
                  <Icon name="chev" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

export function PeriodHistoryDetail() {
  const { t } = useTranslation()
  const id = Number(useParams().id)
  const { data, isError, refetch, isFetching } = useQuery({ queryKey: ['closing', id], queryFn: () => fetchClosing(id) })

  if (!data?.summary) {
    return (
      <>
        <PageTitle title={t('period.detailTitle')} />
        {isError ? <ErrorState onRetry={() => refetch()} retrying={isFetching} /> : <PeriodDetailSkeleton />}
      </>
    )
  }

  return (
    <>
      <PageTitle title={t('period.periodOf', { period: periodLabel(data.period) })} />
      <PeriodSummary s={data.summary} balanceHref={`/period-history/${data.id}/saldo`} />
      <a className="btn wide soft" href={`/api/period/closings/${data.id}/csv`} download>{t('period.downloadCsv')}</a>
    </>
  )
}

export function PeriodHistoryBalance() {
  const { t } = useTranslation()
  const id = Number(useParams().id)
  const { data, isError, refetch, isFetching } = useQuery({ queryKey: ['closing', id], queryFn: () => fetchClosing(id) })
  if (!data?.summary) return isError ? <ErrorState onRetry={() => refetch()} retrying={isFetching} /> : <PeriodDetailSkeleton />
  return (
    <>
      <PageTitle title={t('period.balanceOf', { period: periodLabel(data.period) })} />
      <div className="sec-head"><h2>{t('period.balanceOf', { period: periodLabel(data.period) })}</h2></div>
      <BalanceRows pockets={data.summary.pockets} showOpening />
    </>
  )
}
