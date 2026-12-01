import { Link } from 'react-router-dom'

// DATA CONTOH untuk menilai gaya. Bukan data nyata; diganti saat modul Kantong dan Token dibuat.
const kantong = [
  { nama: 'Makan', sisa: 1250000, jatah: 2000000, warna: '#4b4fd8' },
  { nama: 'Transport', sisa: 380000, jatah: 600000, warna: '#12805c' },
  { nama: 'Tagihan', sisa: 0, jatah: 1500000, warna: '#c23a3a' },
  { nama: 'Tabungan', sisa: 3000000, jatah: 3000000, warna: '#9a5b06' },
]

const hari = [
  {
    judul: 'Hari ini',
    isi: [
      { ket: 'Makan siang', kantong: 'Makan', jml: -45000 },
      { ket: 'Parkir', kantong: 'Transport', jml: -5000 },
    ],
  },
  {
    judul: 'Kemarin',
    isi: [
      { ket: 'Gaji masuk', kantong: 'Pemasukan', jml: 12000000 },
      { ket: 'Listrik', kantong: 'Tagihan', jml: -350000 },
    ],
  },
]

const rp = (n: number) => `${n < 0 ? '-' : ''}Rp ${Math.abs(n).toLocaleString('id-ID')}`

export default function Beranda() {
  const total = kantong.reduce((s, k) => s + k.sisa, 0)

  return (
    <>
      <h1>Beranda</h1>
      <p className="contoh">Tampilan contoh dengan data tiruan. Data nyata menyusul bersama modul Kantong dan Token.</p>
      <div className="hero saldo-hero">
        <p>Sisa seluruh kantong</p>
        <strong>{rp(total)}</strong>
      </div>
      <section aria-labelledby="h-kantong" className="hari">
        <h2 id="h-kantong">Kantong</h2>
        <div className="grid-kantong">
          {kantong.map((k) => (
            <div className="kantong" key={k.nama}>
              <span className="nama">
                <span className="dot" style={{ background: k.warna }} aria-hidden="true" />
                {k.nama}
              </span>
              <span className="sisa">{rp(k.sisa)}</span>
              <div className="bar" role="progressbar" aria-label={`Sisa ${k.nama}`} aria-valuemin={0} aria-valuemax={k.jatah} aria-valuenow={k.sisa}>
                <span style={{ width: `${(k.sisa / k.jatah) * 100}%`, background: k.warna }} />
              </div>
              <span className="hint">dari {rp(k.jatah)}</span>
            </div>
          ))}
        </div>
      </section>
      <section aria-labelledby="h-riwayat" className="hari">
        <h2 id="h-riwayat">Riwayat</h2>
        {hari.map((h) => (
          <div className="hari" key={h.judul}>
            <h3>{h.judul}</h3>
            {h.isi.map((t) => (
              <div className="trx" key={t.ket}>
                <span className="ket">
                  {t.ket}
                  <small>{t.kantong}</small>
                </span>
                <span className={t.jml > 0 ? 'jml masuk' : 'jml'}>{rp(t.jml)}</span>
              </div>
            ))}
          </div>
        ))}
        <Link to="/pengaturan">Buka pengaturan</Link>
      </section>
    </>
  )
}
