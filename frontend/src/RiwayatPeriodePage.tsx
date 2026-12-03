import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { PeriodeDetailSkeleton, PeriodeListSkeleton } from './Skeletons'
import { fetchClosing, fetchClosings } from './api'
import Icon from './Icon'
import { EmptyState, ErrorState, PageTitle } from './ui'
import PeriodeSummary, { SaldoRows } from './PeriodeSummary'
import { periodLabel, rp } from './money'
import { palet, tone } from './theme'

export function RiwayatPeriodePage() {
  const { data, isPending, isError, refetch, isFetching } = useQuery({ queryKey: ['closings'], queryFn: fetchClosings })
  const rows = Array.isArray(data) ? data : []

  return (
    <>
      <PageTitle title="Riwayat periode" hint="Periode yang sudah ditutup" />
      <section aria-labelledby="h-periode" className="hari">
        <div className="sec-head"><h2 id="h-periode">Pengeluaran per periode yang ditutup</h2></div>
        {isError && !data ? (
          <ErrorState onRetry={() => refetch()} retrying={isFetching} />
        ) : isPending ? (
          <PeriodeListSkeleton />
        ) : rows.length === 0 ? (
          <EmptyState icon="clock" title="Belum ada periode yang ditutup" hint="Periode muncul di sini setelah kamu menutup bulan." />
        ) : (
          <ul className="rows">
            {rows.map((r, n) => (
              <li key={r.id}>
                <Link to={`/riwayat-periode/${r.id}`} className="link-row" style={tone(palet[n % palet.length])}>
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

export function RiwayatPeriodeDetail() {
  const id = Number(useParams().id)
  const { data, isError, refetch, isFetching } = useQuery({ queryKey: ['closing', id], queryFn: () => fetchClosing(id) })

  if (!data?.summary) {
    return (
      <>
        <PageTitle title="Detail periode" />
        {isError ? <ErrorState onRetry={() => refetch()} retrying={isFetching} /> : <PeriodeDetailSkeleton />}
      </>
    )
  }

  return (
    <>
      <PageTitle title={`Periode ${periodLabel(data.period)}`} />
      <PeriodeSummary s={data.summary} saldoHref={`/riwayat-periode/${data.id}/saldo`} />
      <a className="btn wide soft" href={`/api/period/closings/${data.id}/csv`} download>Unduh CSV</a>
    </>
  )
}

export function RiwayatPeriodeSaldo() {
  const id = Number(useParams().id)
  const { data, isError, refetch, isFetching } = useQuery({ queryKey: ['closing', id], queryFn: () => fetchClosing(id) })
  if (!data?.summary) return isError ? <ErrorState onRetry={() => refetch()} retrying={isFetching} /> : <PeriodeDetailSkeleton />
  return (
    <>
      <PageTitle title={`Saldo kantong ${periodLabel(data.period)}`} />
      <div className="sec-head"><h2>Saldo kantong {periodLabel(data.period)}</h2></div>
      <SaldoRows pockets={data.summary.pockets} showOpening />
    </>
  )
}
