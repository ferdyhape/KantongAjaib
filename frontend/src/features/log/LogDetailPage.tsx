import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { ApiError, fetchLogEntry } from '@/api/api'
import { reasonDetailText, reasonText } from '@/api/reasonMessages'
import Icon from '@/components/Icon'
import { eventLabel, normalizeEvent } from './LogList'
import { rp } from '@/lib/money'
import { TransactionDetailSkeleton } from '@/components/Skeletons'
import { EmptyState, ErrorState } from '@/components/ui'

const flagLabel: Record<string, string> = {
  backdated: 'Susulan', susulan: 'Susulan', otomatis: 'Otomatis', loan: 'Pinjaman', pinjaman: 'Pinjaman',
  covered: 'Talangan', talangan: 'Talangan', bill_reminder: 'Pengingat tagihan', reminder_tagihan: 'Pengingat tagihan',
}

const day = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })

/** Rincian satu entri log: semua keterangan yang tidak muat di daftar. */
export default function LogDetailPage() {
  const id = Number(useParams().id)
  const log = useQuery({ queryKey: ['pockets', 'log', 'one', id], queryFn: () => fetchLogEntry(id) })

  if (log.isError) {
    const missing = log.error instanceof ApiError && log.error.status === 404
    return missing ? (
      <EmptyState icon="clock" title="Catatan tidak ditemukan" hint="Entri log ini tidak ada atau tautannya keliru.">
        <Link to="/log" className="btn soft">Kembali ke Log<Icon name="chev" /></Link>
      </EmptyState>
    ) : (
      <ErrorState onRetry={() => log.refetch()} retrying={log.isFetching} />
    )
  }
  if (!log.data) return <TransactionDetailSkeleton />
  const l = log.data
  const flagList = Object.entries(l.flags ?? {}).filter(([, v]) => v && v !== false).map(([k]) => flagLabel[k]).filter(Boolean)
  const route = l.from_name && l.to_name ? `${l.from_name} → ${l.to_name}` : l.to_name ? `Ke ${l.to_name}` : l.from_name ? `Dari ${l.from_name}` : null

  return (
    <>
      <section className="balance" aria-label="Ringkasan log">
        <div>
          <p className="lbl">{eventLabel[normalizeEvent(l.event)] ?? l.event}</p>
          <h1 className="amt">{rp(l.amount)}</h1>
          {route && <p className="hint">{route}</p>}
        </div>
      </section>
      <section aria-labelledby="h-details" className="section-group">
        <div className="sec-head"><h2 id="h-details">Rincian</h2></div>
        <dl className="detail">
          <dt>Tanggal</dt><dd>{day(l.occurred_at)}</dd>
          <dt>Jam</dt><dd>{clock(l.occurred_at)}</dd>
          <dt>Periode</dt><dd>{l.period}</dd>
          {l.from_name && (<><dt>Dari</dt><dd><Link to={`/log?pocket_id=${l.from_pocket_id}`}>{l.from_name}</Link></dd></>)}
          {l.to_name && (<><dt>Ke</dt><dd><Link to={`/log?pocket_id=${l.to_pocket_id}`}>{l.to_name}</Link></dd></>)}
          {l.reason && (<><dt>Alasan</dt><dd>{reasonText(l)}</dd></>)}
          {reasonDetailText(l) && (<><dt>Keterangan</dt><dd>{reasonDetailText(l)}</dd></>)}
          {l.reference && (<><dt>Referensi</dt><dd>{l.reference}</dd></>)}
          {flagList.length > 0 && (<><dt>Tanda</dt><dd>{flagList.join(', ')}</dd></>)}
          {l.reverses_id && (<><dt>Membatalkan</dt><dd><Link to={`/log/${l.reverses_id}`}>Lihat entri asli</Link></dd></>)}
        </dl>
      </section>
      {(l.transaction_id || l.need_id) && (
        <div className="detail-actions">
          {l.transaction_id && <Link to={`/history/${l.transaction_id}`} className="btn wide soft">Lihat transaksi<Icon name="chev" /></Link>}
          {l.need_id && <Link to={`/needs/${l.need_id}`} className="btn wide soft">Lihat kebutuhan<Icon name="chev" /></Link>}
        </div>
      )}
    </>
  )
}
