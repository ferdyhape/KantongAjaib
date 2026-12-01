import { Link, useOutletContext } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchBills, fetchClosingPreview, fetchPockets, type Pocket } from './api'
import Icon, { type IconName } from './Icon'
import { rp as fmt } from './money'
import Riwayat from './Riwayat'
import { palet, tone } from './theme'
import type { ShellContext } from './Shell'

const icons: Partial<Record<Pocket['kind'], IconName>> = { utama: 'wallet', tabungan: 'bag', token: 'tag', sisa: 'coin', tekor: 'swap' }
const rp = (n: number) => (n < 0 ? `-${fmt(-n)}` : fmt(n))
const sisaSingkat = (n: number) =>
  Math.abs(n) >= 1000000 ? `${(n / 1000000).toLocaleString('id-ID')} jt` : Math.abs(n) >= 1000 ? `${Math.round(n / 1000)} rb` : String(n)

export default function Beranda() {
  const { data: pockets = [], isPending } = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const { data: bills } = useQuery({ queryKey: ['bills'], queryFn: fetchBills })
  const { data: closing } = useQuery({ queryKey: ['closing-preview'], queryFn: fetchClosingPreview })
  const { openCatat } = useOutletContext<ShellContext>()
  const total = pockets.reduce((s, p) => s + Number(p.balance), 0)

  return (
    <>
      <h1 className="sr-only">Beranda</h1>
      <section className="balance" aria-label="Sisa seluruh kantong">
        <div>
          <p className="lbl">Sisa seluruh kantong</p>
          {isPending ? <span className="skeleton skel-amt" aria-label="Memuat saldo" /> : <p className="amt">{rp(total)}</p>}
        </div>
        <div className="acts">
          <button type="button" className="act" onClick={openCatat}><i><Icon name="up" /></i>Catat</button>
          <Link to="/tabungan" className="act"><i><Icon name="swap" /></i>Pindah</Link>
          <Link to="/riwayat" className="act"><i><Icon name="clock" /></i>Riwayat</Link>
        </div>
      </section>

      <div className="rows">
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
                {Number(bills.fund) > 0 && ` · dana ${rp(Number(bills.fund))}`}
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
      </div>

      <nav className="shortcuts" aria-label="Pintasan">
        <Link to="/laporan"><i><Icon name="chart" /></i>Laporan</Link>
        <Link to="/riwayat-periode"><i><Icon name="clock" /></i>Riwayat periode</Link>
      </nav>

      <section aria-labelledby="h-kantong" className="hari">
        <div className="sec-head">
          <h2 id="h-kantong">Kantong</h2>
          <Link to="/pengaturan/kebutuhan" className="round small" aria-label="Kelola kebutuhan" title="Kelola kebutuhan"><Icon name="gear" /></Link>
        </div>
        {isPending ? (
          <div className="tiles" aria-busy="true" aria-label="Memuat kantong">
            {[0, 1, 2, 3].map((n) => <div key={n} className="skeleton skel-tile" />)}
          </div>
        ) : (
        <div className="tiles stagger">
          {pockets.map((p, n) => (
            <div className="tile" key={p.id} style={{ ...tone(palet[n % palet.length]), '--i': n } as React.CSSProperties}>
              <i><Icon name={icons[p.kind] ?? 'coin'} /></i>
              {p.name}
              <small>{sisaSingkat(Number(p.balance))}</small>
            </div>
          ))}
        </div>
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
