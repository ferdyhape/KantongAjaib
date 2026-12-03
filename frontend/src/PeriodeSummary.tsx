import { Link } from 'react-router-dom'
import Icon from './Icon'
import { groups, normalizeKind } from './kantongGroups'
import { periodLabel, rp } from './money'
import { palet, tone } from './theme'
import type { ClosingSummary } from './api'

function Stat({ label, value, icon = 'coin', n = 0 }: { label: string; value: string; icon?: string; n?: number }) {
  return (
    <li className="row" style={tone(palet[n % palet.length])}>
      <span className="tile-ic"><Icon name={icon as never} /></span>
      <span className="row-main"><strong>{label}</strong></span>
      <b className="row-amt">{rp(value)}</b>
    </li>
  )
}

export function SaldoRows({ pockets, showOpening = false }: { pockets: ClosingSummary['pockets']; showOpening?: boolean }) {
  return (
    <ul className="rows">
      {pockets.map((p, n) => (
        <li key={`${p.kind}-${p.pocket}`} className="row" style={tone(palet[n % palet.length])}>
          <span className="tile-ic"><Icon name="wallet" /></span>
          <Link to={normalizeKind(p.kind) in groups ? `/kantong/${normalizeKind(p.kind)}` : '/tabungan'} className="row-main row-link">
            <strong>{p.pocket}</strong>
            {showOpening && <small>Awal {rp(p.opening)}</small>}
          </Link>
          <b className="row-amt">{rp(p.closing)}</b>
        </li>
      ))}
    </ul>
  )
}
/** Ringkasan satu periode; dipakai pratinjau Tutup Bulan dan potret riwayat. */
export default function PeriodeSummary({ s, saldoHref }: { s: ClosingSummary; saldoHref?: string }) {
  const top = [...s.pockets].sort((a, b) => Number(b.closing) - Number(a.closing)).slice(0, 4)
  const delta = s.comparison ? Number(s.spending_total) - Number(s.comparison.spending_total) : 0

  return (
    <>
      <section className="balance" aria-label="Ringkasan periode">
        <div>
          <p className="lbl">Pengeluaran {periodLabel(s.period)}</p>
          <p className="amt">{rp(s.spending_total)}</p>
        </div>
        <p className="lbl">
          {s.comparison
            ? `${delta === 0 ? 'Sama dengan' : delta > 0 ? `Naik ${rp(delta)} dari` : `Turun ${rp(-delta)} dari`} ${periodLabel(s.comparison.period)}`
            : 'Belum ada periode sebelumnya untuk dibandingkan'}
        </p>
      </section>

      <section aria-labelledby="h-ringkas" className="hari">
        <div className="sec-head"><h2 id="h-ringkas">Ringkasan</h2></div>
        <ul className="rows">
          <Stat label="Pemasukan" value={s.income} icon="plus" n={0} />
          <Stat label="Kembalian ke Kantong Sisa" value={          s.change} icon="restore" n={1} />
                    <Stat label="Tekor terpakai" value={s.shortfall_used} icon="alert" n={2} />
          <Stat label="Pinjaman diambil" value={s.loans_taken} icon="out" n={3} />
          <Stat label="Pinjaman dikembalikan" value={s.loans_repaid} icon="up" n={4} />
          <Stat label="Pinjaman belum lunas" value={s.loans_outstanding} icon="clock" n={5} />
        </ul>
      </section>

      <section aria-labelledby="h-kategori" className="hari">
        <div className="sec-head"><h2 id="h-kategori">Pengeluaran per kategori</h2></div>
        {s.spending_by_category.length === 0 ? (
          <p className="hint">Tidak ada pengeluaran di periode ini.</p>
        ) : (
          <ul className="rows">
            {s.spending_by_category.map((c, n) => (
              <li key={c.category} className="row" style={tone(palet[n % palet.length])}>
                <span className="tile-ic"><Icon name="tag" /></span>
                <Link to={`/riwayat?q=${encodeURIComponent(c.category)}&month=${s.period}`} className="row-main row-link"><strong>{c.category}</strong></Link>
                <b className="row-amt">{rp(c.total)}</b>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="h-saldo" className="hari">
        <div className="sec-head"><h2 id="h-saldo">Saldo kantong</h2></div>
        <SaldoRows pockets={saldoHref ? top : s.pockets} />
        {saldoHref && s.pockets.length > top.length && (
          <Link to={saldoHref} className="btn wide soft">Lihat semua {s.pockets.length} kantong<Icon name="chev" /></Link>
        )}
      </section>
      {s.bills.length > 0 && (
        <section aria-labelledby="h-bill" className="hari">
          <div className="sec-head"><h2 id="h-bill">Biaya tetap</h2></div>
          <ul className="rows">
            {s.bills.map((b) => (
              <li key={b.name} className="row" style={tone(palet[0])}>
                <span className="tile-ic"><Icon name="calendar" /></span>
                <span className="row-main"><strong>{b.name}</strong></span>
                {b.paid ? (b.paid_amount && <b className="row-amt">{rp(b.paid_amount)}</b>) : <span className="row-val">Belum</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {s.closing && (
        <section aria-labelledby="h-tutup" className="hari">
          <div className="sec-head"><h2 id="h-tutup">Saat ditutup</h2></div>
          <ul className="rows">
            {s.closing.leftover_moved.map((m) => (
              <li key={m.pocket} className="row" style={tone(palet[0])}>
                <span className="tile-ic"><Icon name="restore" /></span>
                <span className="row-main"><strong>{m.pocket} → Kantong Sisa</strong></span>
                <b className="row-amt">{rp(m.amount)}</b>
              </li>
            ))}
            {s.closing.main_buckets.map((m) => (
              <li key={m.pocket} className="row" style={tone(palet[1])}>
                <span className="tile-ic"><Icon name="swap" /></span>
                <span className="row-main"><strong>Dompet Utama → {m.pocket}</strong></span>
                <b className="row-amt">{rp(m.amount)}</b>
              </li>
            ))}
            <Stat label="Terbawa di Dompet Utama" value={s.closing.main_carried} icon="wallet" n={1} />
          </ul>
        </section>
      )}

      {s.unpaid_token_bills && s.unpaid_token_bills.length > 0 && (
        <p className="hint">
          Belum dibayar saat periode ditutup: {s.unpaid_token_bills.map((b) => b.name).join(', ')}.
        </p>
      )}
    </>
  )
}
