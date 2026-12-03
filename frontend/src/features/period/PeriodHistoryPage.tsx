import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { PeriodDetailSkeleton, PeriodListSkeleton } from '@/components/Skeletons'
import { fetchClosing, fetchClosings } from '@/api/api'
import Icon from '@/components/Icon'
import { EmptyState, ErrorState, PageTitle } from '@/components/ui'
import PeriodSummary, { BalanceRows } from './PeriodSummary'
import { periodLabel, rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'

export function PeriodHistoryPage() {
  const { data, isPending, isError, refetch, isFetching } = useQuery({ queryKey: ['closings'], queryFn: fetchClosings })
  const rows = Array.isArray(data) ? data : []

  return (
    <>
      <PageTitle title="Riwayat periode" hint="Periode yang sudah ditutup" />
      <section aria-labelledby="h-period" className="section-group">
        <div className="sec-head"><h2 id="h-period">Pengeluaran per periode yang ditutup</h2></div>
        {isError && !data ? (
          <ErrorState onRetry={() => refetch()} retrying={isFetching} />
        ) : isPending ? (
          <PeriodListSkeleton />
        ) : rows.length === 0 ? (
          <EmptyState icon="clock" title="Belum ada periode yang ditutup" hint="Periode muncul di sini setelah kamu menutup bulan." />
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
  const id = Number(useParams().id)
  const { data, isError, refetch, isFetching } = useQuery({ queryKey: ['closing', id], queryFn: () => fetchClosing(id) })

  if (!data?.summary) {
    return (
      <>
        <PageTitle title="Detail periode" />
        {isError ? <ErrorState onRetry={() => refetch()} retrying={isFetching} /> : <PeriodDetailSkeleton />}
      </>
    )
  }

  return (
    <>
      <PageTitle title={`Periode ${periodLabel(data.period)}`} />
      <PeriodSummary s={data.summary} balanceHref={`/period-history/${data.id}/saldo`} />
      <a className="btn wide soft" href={`/api/period/closings/${data.id}/csv`} download>Unduh CSV</a>
    </>
  )
}

export function PeriodHistoryBalance() {
  const id = Number(useParams().id)
  const { data, isError, refetch, isFetching } = useQuery({ queryKey: ['closing', id], queryFn: () => fetchClosing(id) })
  if (!data?.summary) return isError ? <ErrorState onRetry={() => refetch()} retrying={isFetching} /> : <PeriodDetailSkeleton />
  return (
    <>
      <PageTitle title={`Saldo kantong ${periodLabel(data.period)}`} />
      <div className="sec-head"><h2>Saldo kantong {periodLabel(data.period)}</h2></div>
      <BalanceRows pockets={data.summary.pockets} showOpening />
    </>
  )
}
