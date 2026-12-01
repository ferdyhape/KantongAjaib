import { Link, useOutletContext } from 'react-router-dom'
import { useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { PullToRefresh } from './PullToRefresh'
import { fetchBills, fetchClosingPreview, fetchNeeds, fetchPockets, type Pocket } from './api'
import Icon from './Icon'
import { Amt, ErrorState } from './ui'
import { BerandaKantongSkeleton, SkRows } from './Skeletons'
import { rp as fmt } from './money'
import { groups } from './kantongGroups'
import Riwayat from './Riwayat'
import { palet, tone } from './theme'
import type { ShellContext } from './Shell'

const rp = (n: number) => (n < 0 ? `-${fmt(-n)}` : fmt(n))

export default function Beranda() {
  const pocketsQ = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const needsQ = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const billsQ = useQuery({ queryKey: ['bills'], queryFn: fetchBills })
  const closingQ = useQuery({ queryKey: ['closing-preview'], queryFn: fetchClosingPreview })
  const pockets = pocketsQ.data ?? []
  const needs = needsQ.data ?? []
  const bills = billsQ.data
  const closing = closingQ.data
  const isPending = pocketsQ.isPending || needsQ.isPending || billsQ.isPending || closingQ.isPending
  const { openCatat } = useOutletContext<ShellContext>()
  const qc = useQueryClient()
  const refresh = useCallback(
    () => Promise.all(['pockets', 'needs', 'bills', 'closing-preview', 'transactions'].map((k) => qc.refetchQueries({ queryKey: [k] }))),
    [qc],
  )
  const total = pockets.reduce((s, p) => s + Number(p.balance), 0)
  const direct = new Set(needs.filter((n) => n.pay_method === 'langsung').map((n) => n.name))
  const live = pockets.filter((p) => !p.archived)
  const sum = (list: Pocket[]) => list.reduce((s, p) => s + Number(p.balance), 0)
  const ofKind = (k: Pocket['kind']) => live.filter((p) => p.kind === k && !(k === 'token' && direct.has(p.name)))
  const tokens = ofKind('token')
  const savings = ofKind('tabungan')
  const kantong = [
    { to: '/kantong/utama', title: 'Dompet Utama', note: groups.utama.note, icon: groups.utama.icon, amount: sum(ofKind('utama')), show: true },
    { to: '/kantong/token', title: 'Kantong Token', note: `${tokens.length} kebutuhan`, icon: groups.token.icon, amount: sum(tokens), show: true },
    { to: '/kantong/sisa', title: 'Kantong Sisa', note: 'Kembalian dan sisa bulan', icon: groups.sisa.icon, amount: sum(ofKind('sisa')), show: ofKind('sisa').length > 0 },
    { to: ofKind('tekor').length ? '/kantong/tekor' : '/pengaturan/kebutuhan', title: 'Kantong Tekor', note: ofKind('tekor').length ? 'Cadangan token yang kurang' : 'Belum dibuat, atur di Kebutuhan', icon: groups.tekor.icon, amount: sum(ofKind('tekor')), show: true },
    { to: '/tabungan', title: 'Kantong Tabungan', note: `${savings.length} tabungan`, icon: 'bag' as const, amount: sum(savings), show: true },
  ].filter((g) => g.show)
  return (
    <>
      <PullToRefresh onRefresh={refresh} />
      <h1 className="sr-only">Beranda</h1>
      <section className="balance" aria-label="Sisa seluruh kantong">
        <div>
          <p className="lbl">Sisa seluruh kantong</p>
          {isPending ? <span className="skeleton skel-amt" aria-label="Memuat saldo" /> : <p className="amt">{pocketsQ.isError ? '—' : rp(total)}</p>}
        </div>
        <div className="acts">
          <button type="button" className="act" onClick={openCatat}><i><Icon name="pencil" /></i>Catat</button>
          <Link to="/tabungan" className="act"><i><Icon name="swap" /></i>Pindah</Link>
          <Link to="/riwayat" className="act"><i><Icon name="clock" /></i>Riwayat</Link>
        </div>
      </section>

      {isPending ? <SkRows n={3} link /> : <div className="rows">
        <Link to="/jatah" className="link-row">
          <span className="tile-ic sm"><Icon name="wallet" /></span>
          <span className="row-main">
            <strong>Jatah token bulanan</strong>
            <small>Bagi gaji ke kantong tiap kebutuhan</small>
          </span>
          <Icon name="chev" />
        </Link>
  
        {bills?.bills?.length ? (
          <Link to="/tagihan" className="link-row">
            <span className="tile-ic sm"><Icon name="calendar" /></span>
            <span className="row-main">
              <strong>Tagihan bulan ini</strong>
              <small>
                {bills.bills.filter((b) => !b.paid).length} belum dibayar
                {bills.bills.some((b) => !b.paid && b.days_left < 0) && ` · ${bills.bills.filter((b) => !b.paid && b.days_left < 0).length} terlambat`}
                {Number(bills.fund) > 0 && <> · dana <Amt v={bills.fund} /></>}
              </small>
            </span>
            <Icon name="chev" />
          </Link>
        ) : null}
  
        {closing?.target?.closable && (
          <Link to="/tutup-bulan" className="link-row">
            <span className="tile-ic sm"><Icon name="lock" /></span>
            <span className="row-main">
              <strong>Tutup bulan</strong>
              <small>Periode {closing.target.period} sudah berakhir</small>
            </span>
            <Icon name="chev" />
          </Link>
        )}
      </div>}

      <nav className="shortcuts" aria-label="Pintasan">
        <Link to="/laporan"><i><Icon name="chart" /></i>Laporan</Link>
        <Link to="/riwayat-periode"><i><Icon name="calendar" /></i>Riwayat periode</Link>
      </nav>

      <section aria-labelledby="h-kantong" className="hari">
        <div className="sec-head">
          <h2 id="h-kantong">Kantong</h2>
        </div>
        {isPending ? (
          <BerandaKantongSkeleton />
        ) : pocketsQ.isError ? (
          <ErrorState onRetry={() => pocketsQ.refetch()} retrying={pocketsQ.isFetching} title="Kantong gagal dimuat" />
        ) : (
          <ul className="rows stagger">
            {kantong.map((g, n) => (
              <li key={g.to} style={{ ...tone(palet[n % palet.length]), '--i': n } as React.CSSProperties}>
                <Link to={g.to} className="link-row">
                  <span className="tile-ic sm"><Icon name={g.icon} /></span>
                  <span className="row-main">
                    <strong>{g.title}</strong>
                    <small>{g.note}</small>
                  </span>
                  <b className="row-amt"><Amt v={g.amount} /></b>
                  <Icon name="chev" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="h-riwayat" className="hari">
        <div className="sec-head">
          <h2 id="h-riwayat">Riwayat terbaru</h2>
        </div>
        <Riwayat />
      </section>
    </>
  )
}
