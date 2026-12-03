import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchBills, fetchClosingPreview, fetchNeeds, fetchPockets, type Pocket } from './api'
import Icon from './Icon'
import { Amt, ErrorState, PageTitle } from './ui'
import { BerandaKantongSkeleton, SkRows } from './Skeletons'
import { rp as fmt } from './money'
import { groups } from './kantongGroups'
import Riwayat from './Riwayat'
import { palet, tokPalet, tone } from './theme'
import { QuickTokenButton, quickNeeds, tokensLeftNote, useQuickToken } from './QuickToken'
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
  const quickToken = useQuickToken(openCatat)
  const quick = quickNeeds(needs)

  const unpaid = bills?.bills?.filter((b) => !b.paid).length ?? 0
  const late = bills?.bills?.filter((b) => !b.paid && b.days_left < 0).length ?? 0
  const lateTop = bills?.bills?.filter((b) => !b.paid && b.days_left < 0).sort((a, b) => a.days_left - b.days_left)[0]
  const [lateHidden, setLateHidden] = useState(() => sessionStorage.getItem('late-bills-hidden') === '1')
  const total = pockets.reduce((s, p) => s + Number(p.balance), 0)
  const direct = new Set(needs.filter((n) => n.pay_method === 'direct').map((n) => n.name))
  const live = pockets.filter((p) => !p.archived)
  const sum = (list: Pocket[]) => list.reduce((s, p) => s + Number(p.balance), 0)
  const ofKind = (k: Pocket['kind']) => live.filter((p) => p.kind === k && !(k === 'token' && direct.has(p.name)))
  const tokens = ofKind('token')
  const savings = ofKind('savings')
  const kantong = [
    { to: '/kantong/main', title: 'Dompet Utama', note: groups.main.note, icon: groups.main.icon, amount: sum(ofKind('main')), show: true },
    { to: '/kantong/token', title: 'Kantong Token', note: `${tokens.length} kebutuhan`, icon: groups.token.icon, amount: sum(tokens), show: true },
    { to: '/kantong/leftover', title: 'Kantong Sisa', note: 'Kembalian dan sisa bulan', icon: groups.leftover.icon, amount: sum(ofKind('leftover')), show: ofKind('leftover').length > 0 },
    { to: ofKind('shortfall').length ? '/kantong/shortfall' : '/kebutuhan', title: 'Kantong Tekor', note: ofKind('shortfall').length ? 'Cadangan token yang kurang' : 'Belum dibuat, atur di Kebutuhan', icon: groups.shortfall.icon, amount: sum(ofKind('shortfall')), show: true },
    { to: '/tabungan', title: 'Kantong Tabungan', note: `${savings.length} tabungan`, icon: 'bag' as const, amount: sum(savings), show: true },
  ].filter((g) => g.show)
  return (
    <>
      <PageTitle title="Beranda" hint="Ringkasan keuanganmu bulan ini" />
      {late > 0 && !lateHidden && (
        <div className="alert-bar" role="alert">
          <Link to={lateTop ? `/tagihan?bayar=${lateTop.need_id}` : '/tagihan'} className="alert-link">
            <Icon name="alert" />
            <span>
              <strong>{late} tagihan terlambat</strong>
              {lateTop && <small className="alert-sub">Bayar {lateTop.name} (lewat {-lateTop.days_left} hari)</small>}
            </span>
          </Link>
          <button type="button" className="round small" aria-label="Sembunyikan peringatan" onClick={() => { sessionStorage.setItem('late-bills-hidden', '1'); setLateHidden(true) }}><Icon name="close" /></button>
        </div>
      )}
      <section className="balance" aria-label="Sisa seluruh kantong">
        <button type="button" className="jump" aria-label="Sisa seluruh kantong, lihat rincian kantong" onClick={() => document.getElementById('h-kantong')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          <p className="lbl">Sisa seluruh kantong</p>
          {isPending ? <span className="skeleton skel-amt" aria-label="Memuat saldo" /> : <p className="amt">{pocketsQ.isError ? '—' : rp(total)}</p>}
        </button>
        <div className="acts">
          <button type="button" className="act" onClick={() => openCatat()}><i><Icon name="pencil" /></i>Catat</button>
          <Link to="/tabungan" className="act"><i><Icon name="swap" /></i>Pindah</Link>
          <Link to="/riwayat" className="act"><i><Icon name="clock" /></i>Riwayat</Link>
        </div>
      </section>

      {!isPending && quick.length > 0 && (
        <section aria-labelledby="h-cepat" className="hari">
          <div className="sec-head">
            <h2 id="h-cepat">Catat token cepat</h2>
          </div>
          <ul className="rows">
            {quick.slice(0, 3).map((n) => (
              <li key={n.id} className="row" style={tone(tokPalet[n.id % tokPalet.length])}>
                <span className="tile-ic"><Icon name="coin" /></span>
                <button type="button" className="row-main row-btn" onClick={() => openCatat({ needId: n.id })} aria-label={`Catat ${n.name}, ubah isian`}>
                  <strong>{n.name}</strong>
                  <small>{[`${rp(Number(n.token_value))}/token`, tokensLeftNote(n)].filter(Boolean).join(' · ')}</small>
                </button>
                <QuickTokenButton need={n} run={quickToken.run} busy={quickToken.busyId === n.id} />
              </li>
            ))}
          </ul>
          {quickToken.gate}
        </section>
      )}

      {isPending ? <SkRows n={3} link /> : <div className="rows">
        <Link to="/jatah" className="link-row">
          <span className="tile-ic sm"><Icon name="wallet" /></span>
          <span className="row-main">
            <strong>Jatah token bulanan</strong>
          </span>
          <Icon name="chev" />
        </Link>
  
        {bills?.bills?.length ? (
          <Link to="/tagihan" className="link-row">
            <span className="tile-ic sm"><Icon name="calendar" /></span>
            <span className="row-main">
              <strong>Tagihan bulan ini</strong>
            </span>
            {unpaid > 0 && <span className="count-badge" aria-label={`${unpaid} belum dibayar`}>{unpaid > 9 ? '9+' : unpaid}</span>}
            <Icon name="chev" />
          </Link>
        ) : null}
  
        {closing?.target?.closable && (
          <Link to="/tutup-bulan" className="link-row">
            <span className="tile-ic sm"><Icon name="lock" /></span>
            <span className="row-main">
              <strong>Tutup bulan {closing.target.period}</strong>
            </span>
            <Icon name="chev" />
          </Link>
        )}
      </div>}

      <nav className="shortcuts" aria-label="Pintasan">
        <Link to="/laporan"><i><Icon name="chart" /></i>Laporan</Link>
        <Link to="/log"><i><Icon name="swap" /></i>Log</Link>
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
