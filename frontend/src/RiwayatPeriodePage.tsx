import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { fetchClosing, fetchClosings } from './api'
import Icon from './Icon'
import PeriodeSummary from './PeriodeSummary'
import { periodLabel, rp } from './money'
import { palet, tone } from './theme'

export function RiwayatPeriodePage() {
  const { data, isPending } = useQuery({ queryKey: ['closings'], queryFn: fetchClosings })
  const rows = Array.isArray(data) ? data : []

  return (
    <>
      <h1 className="sr-only">Riwayat periode</h1>
      <section aria-labelledby="h-periode" className="hari">
        <div className="sec-head"><h2 id="h-periode">Periode yang sudah ditutup</h2></div>
        {isPending ? (
          <div aria-busy="true" aria-label="Memuat"><div className="skeleton skel-row" /><div className="skeleton skel-row" /><div className="skeleton skel-row" /></div>
        ) : rows.length === 0 ? (
          <div className="empty">
            <span className="tile-ic big"><Icon name="clock" /></span>
            <strong>Belum ada periode yang ditutup</strong>
          </div>
        ) : (
          <ul className="rows">
            {rows.map((r, n) => (
              <li key={r.id} className="row" style={tone(palet[n % palet.length])}>
                <span className="tile-ic"><Icon name="calendar" /></span>
                <Link to={`/riwayat-periode/${r.id}`} className="row-main">
                  <strong>{periodLabel(r.period)}</strong>
                  <small>Pemasukan {rp(r.income)}</small>
                </Link>
                <b className="row-amt">{rp(r.spending_total)}</b>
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
  const { data } = useQuery({ queryKey: ['closing', id], queryFn: () => fetchClosing(id) })

  if (!data?.summary) {
    return (
      <>
        <h1 className="sr-only">Detail periode</h1>
        <div aria-busy="true" aria-label="Memuat"><div className="skeleton skel-row" /><div className="skeleton skel-row" /></div>
      </>
    )
  }

  return (
    <>
      <h1 className="sr-only">Periode {periodLabel(data.period)}</h1>
      <PeriodeSummary s={data.summary} />
      <a className="btn wide soft" href={`/api/period/closings/${data.id}/csv`} download>Unduh CSV</a>
    </>
  )
}
