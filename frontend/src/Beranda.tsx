import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchPockets } from './api'
import Icon from './Icon'

// Riwayat di bawah masih DATA CONTOH; diganti saat modul transaksi dibuat.
const riwayat = [
  { ket: 'Makan siang', kantong: 'Makan', jml: -45000, ikon: 'food', warna: '#4b4fd8' },
  { ket: 'Parkir', kantong: 'Transport', jml: -5000, ikon: 'bus', warna: '#12805c' },
  { ket: 'Gaji masuk', kantong: 'Pemasukan', jml: 12000000, ikon: 'coin', warna: '#b7791f' },
  { ket: 'Listrik', kantong: 'Tagihan', jml: -350000, ikon: 'bolt', warna: '#c23a3a' },
] as const

const rp = (n: number) => `${n < 0 ? '-' : ''}Rp ${Math.abs(n).toLocaleString('id-ID')}`
const sisaSingkat = (n: number) =>
  Math.abs(n) >= 1000000 ? `${(n / 1000000).toLocaleString('id-ID')} jt` : Math.abs(n) >= 1000 ? `${Math.round(n / 1000)} rb` : String(n)
const palet = ['#4b4fd8', '#12805c', '#c23a3a', '#b7791f', '#7a3fd0', '#0f8b9c']

// Satu warna per kantong; latar pastelnya diturunkan dari warna itu agar tema gelap ikut benar.
const tone = (c: string): CSSProperties =>
  ({ '--tone': c, '--tint': `color-mix(in srgb, ${c} 16%, transparent)` }) as CSSProperties

export default function Beranda() {
  const { data: pockets = [] } = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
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
          <span className="act"><i><Icon name="up" /></i>Catat</span>
          <span className="act"><i><Icon name="swap" /></i>Pindah</span>
          <span className="act"><i><Icon name="clock" /></i>Riwayat</span>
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
          <Link to="/pengaturan">Pengaturan</Link>
        </div>
        {riwayat.map((t) => (
          <div className="trx" key={t.ket} style={tone(t.warna)}>
            <span className="ic"><Icon name={t.ikon} /></span>
            <span className="ket">
              {t.ket}
              <small>{t.kantong}</small>
            </span>
            <span className={t.jml > 0 ? 'jml masuk' : 'jml'}>{rp(t.jml)}</span>
          </div>
        ))}
        <p className="contoh">Tampilan contoh dengan data tiruan; data nyata menyusul bersama modul Kantong dan Token.</p>
      </section>
    </>
  )
}
