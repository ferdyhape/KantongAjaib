import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'

// DATA CONTOH untuk menilai gaya. Bukan data nyata; diganti saat modul Kantong dan Token dibuat.
const kantong = [
  { nama: 'Makan', sisa: 1250000, ikon: 'food', warna: '#4b4fd8' },
  { nama: 'Transport', sisa: 380000, ikon: 'bus', warna: '#12805c' },
  { nama: 'Tagihan', sisa: 0, ikon: 'bolt', warna: '#c23a3a' },
  { nama: 'Tabungan', sisa: 3000000, ikon: 'coin', warna: '#b7791f' },
] as const

const riwayat = [
  { ket: 'Makan siang', kantong: 'Makan', jml: -45000, ikon: 'food', warna: '#4b4fd8' },
  { ket: 'Parkir', kantong: 'Transport', jml: -5000, ikon: 'bus', warna: '#12805c' },
  { ket: 'Gaji masuk', kantong: 'Pemasukan', jml: 12000000, ikon: 'coin', warna: '#b7791f' },
  { ket: 'Listrik', kantong: 'Tagihan', jml: -350000, ikon: 'bolt', warna: '#c23a3a' },
] as const

const rp = (n: number) => `${n < 0 ? '-' : ''}Rp ${Math.abs(n).toLocaleString('id-ID')}`
const sisaSingkat = (n: number) => (n >= 1000000 ? `${(n / 1000000).toLocaleString('id-ID')} jt` : `${Math.round(n / 1000)} rb`)

// Satu warna per kantong; latar pastelnya diturunkan dari warna itu agar tema gelap ikut benar.
const tone = (c: string): CSSProperties =>
  ({ '--tone': c, '--tint': `color-mix(in srgb, ${c} 16%, transparent)` }) as CSSProperties

export default function Beranda() {
  const total = kantong.reduce((s, k) => s + k.sisa, 0)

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

      <section aria-labelledby="h-kantong" className="hari">
        <div className="sec-head">
          <h2 id="h-kantong">Kantong</h2>
        </div>
        <div className="tiles">
          {kantong.map((k) => (
            <div className="tile" key={k.nama} style={tone(k.warna)}>
              <i><Icon name={k.ikon} /></i>
              {k.nama}
              <small>{sisaSingkat(k.sisa)}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="banner" aria-label="Saran">
        <strong>Kantong Tagihan sudah habis</strong>
        <span className="hint">Ambil dari Kantong Sisa untuk menutup tagihan berikutnya.</span>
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
