import type { CSSProperties } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchBills, fetchPockets } from './api'
import Icon from './Icon'
import Riwayat from './Riwayat'
import type { ShellContext } from './Shell'

const rp = (n: number) => `${n < 0 ? '-' : ''}Rp ${Math.abs(n).toLocaleString('id-ID')}`
const sisaSingkat = (n: number) =>
  Math.abs(n) >= 1000000 ? `${(n / 1000000).toLocaleString('id-ID')} jt` : Math.abs(n) >= 1000 ? `${Math.round(n / 1000)} rb` : String(n)
const palet = ['#4b4fd8', '#12805c', '#c23a3a', '#b7791f', '#7a3fd0', '#0f8b9c']

// Satu warna per kantong; latar pastelnya diturunkan dari warna itu agar tema gelap ikut benar.
const tone = (c: string): CSSProperties =>
  ({ '--tone': c, '--tint': `color-mix(in srgb, ${c} 16%, transparent)` }) as CSSProperties

export default function Beranda() {
  const { data: pockets = [] } = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const { data: bills } = useQuery({ queryKey: ['bills'], queryFn: fetchBills })
  const { openCatat } = useOutletContext<ShellContext>()
  const total = pockets.reduce((s, p) => s + Number(p.balance), 0)

  return (
    <>
      <h1 className="sr-only">Beranda</h1>
      <section className="balance" aria-label="Sisa seluruh kantong">
        <div>
          <p className="lbl">Sisa seluruh kantong</p>
          <p className="amt">{rp(total)}</p>
        </div>
        <div className="acts">
          <button type="button" className="act" onClick={openCatat}><i><Icon name="up" /></i>Catat</button>
          <Link to="/tabungan" className="act"><i><Icon name="swap" /></i>Pindah</Link>
          <a href="#h-riwayat" className="act"><i><Icon name="clock" /></i>Riwayat</a>
        </div>
      </section>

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
              {Number(bills.fund.total) > 0 && ` · dana ${rp(Number(bills.fund.total))}`}
            </small>
          </span>
          <Icon name="chev" />
        </Link>
      ) : null}

      <section aria-labelledby="h-kantong" className="hari">
        <div className="sec-head">
          <h2 id="h-kantong">Kantong</h2>
          <Link to="/pengaturan/kebutuhan">Kelola kebutuhan</Link>
        </div>
        <div className="tiles">
          {pockets.map((p, n) => (
            <div className="tile" key={p.id} style={tone(palet[n % palet.length])}>
              <i><Icon name="coin" /></i>
              {p.name}
              <small>{sisaSingkat(Number(p.balance))}</small>
            </div>
          ))}
        </div>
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
