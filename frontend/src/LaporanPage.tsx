import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Tooltip,
} from 'chart.js'
import { useState } from 'react'
import { Bar, Line } from 'react-chartjs-2'
import { fetchReport, type Report, type ReportCell } from './api'
import { periodLabel, rp } from './money'
import { palet } from './theme'
import { Amt, Chip, EmptyState, Segmented, SelectField, Switch } from './ui'
import { LaporanSkeleton } from './Skeletons'

ChartJS.register(BarElement, CategoryScale, Legend, LinearScale, LineElement, PointElement, Tooltip)

type Range = '3' | '6' | '12' | 'bebas'

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888'
const short = (key: string) => `${periodLabel(key).slice(0, 3)} ${key.slice(2, 4)}`
const num = (v: string) => Number(v) || 0
const clip = (s: string, n = 22) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

function chartBase() {
  const ink = css('--ink-2')
  const line = css('--line')
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' as const, labels: { color: ink, boxWidth: 10, usePointStyle: true } } },
    scales: {
      x: { ticks: { color: ink }, grid: { display: false } },
      y: { ticks: { color: ink }, grid: { color: line } },
    },
  }
}

function Susulan({ c }: { c: Pick<ReportCell, 'susulan_count' | 'susulan_amount'> }) {
  if (!c.susulan_count) return null
  return <small className="rpt-note">{c.susulan_count} susulan · <Amt v={c.susulan_amount} tap /></small>
}

function PeriodHead({ r }: { r: Report }) {
  return (
    <>
      {r.periods.map((p) => (
        <th key={p.period} scope="col">
          {short(p.period)}
          {p.status === 'open' && <small className="rpt-note">sementara</small>}
        </th>
      ))}
    </>
  )
}

function Verdict({ v }: { v: ReportCell['verdict'] }) {
  if (v === 'seimbang') return <small className="rpt-note">seimbang</small>
  return <Chip tone={v === 'hemat' ? 'accent' : 'bad'}>{v === 'hemat' ? 'Hemat' : 'Boros'}</Chip>
}

function Trend({ r }: { r: Report }) {
  const data = {
    labels: r.periods.map((p) => short(p.period)),
    datasets: r.needs.map((n, i) => ({
      label: clip(n.name),
      data: n.cells.map((c) => c.used_tokens),
      backgroundColor: css(`--cat-${(i % 6) + 1}`),
      borderRadius: 4,
    })),
  }
  const base = chartBase()
  const opts = { ...base, plugins: { legend: { ...base.plugins.legend, display: r.needs.length <= 8 }, tooltip: { callbacks: { label: (c: { dataset: { label?: string }; parsed: { y: number | null } }) => `${c.dataset.label}: ${c.parsed.y} token` } } } }

  return (
    <section aria-labelledby="h-tren" className="hari">
      <div className="sec-head"><h2 id="h-tren">Token terpakai per kebutuhan</h2></div>
      <div className="card">
        <div className="chart-box"><Bar data={data} options={opts} aria-label="Grafik token terpakai per kebutuhan" /></div>
        <div className="rpt-scroll">
          <table className="rpt">
            <thead><tr><th scope="col">Kebutuhan</th><PeriodHead r={r} /></tr></thead>
            <tbody>
              {r.needs.map((n) => (
                <tr key={n.need_id ?? 'lain'}>
                  <th scope="row">{n.need_id ? <Link to={`/kebutuhan/${n.need_id}`}>{n.name}</Link> : n.name}</th>
                  {n.cells.map((c) => (
                    <td key={c.period}>
                      <b>{c.used_tokens}</b>{n.need_id !== null && <span> / {c.jatah_tokens}</span>}
                      {c.extra_tokens > 0 && <small className="rpt-note">+{c.extra_tokens} tambahan</small>}
                      <Susulan c={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint">Angka kiri: token terpakai dari jatah. Angka kanan: jatah periode itu. Token tambahan dihitung terpisah.</p>
      </div>
    </section>
  )
}

function Selisih({ r }: { r: Report }) {
  const data = {
    labels: r.periods.map((p) => short(p.period)),
    datasets: [{
      label: 'Net selisih',
      data: r.totals.map((t) => num(t.net)),
      backgroundColor: r.totals.map((t) => (num(t.net) >= 0 ? css('--good') : css('--bad'))),
      borderRadius: 4,
    }],
  }
  const opts = { ...chartBase(), plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c: { parsed: { y: number | null } }) => rp(c.parsed.y ?? 0) } } } }
  const tone = (v: string) => (num(v) > 0 ? 'good' : num(v) < 0 ? 'bad' : '')

  return (
    <section aria-labelledby="h-selisih" className="hari">
      <div className="sec-head"><h2 id="h-selisih">Pola selisih: hemat atau boros</h2></div>
      <div className="card">
        <div className="chart-box"><Bar data={data} options={opts} aria-label="Grafik net selisih per periode" /></div>
        <div className="rpt-scroll">
          <table className="rpt">
            <thead><tr><th scope="col">Kebutuhan</th><PeriodHead r={r} /></tr></thead>
            <tbody>
              {r.needs.map((n) => (
                <tr key={n.need_id ?? 'lain'}>
                  <th scope="row">{n.need_id ? <Link to={`/kebutuhan/${n.need_id}`}>{n.name}</Link> : n.name}</th>
                  {n.cells.map((c) => (
                    <td key={c.period}>
                      <b className={tone(c.net)}>{rp(c.net)}</b>
                      <Verdict v={c.verdict} />
                      <Susulan c={c} />
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="rpt-total">
                <th scope="row">Total</th>
                {r.totals.map((t) => (
                  <td key={t.period}>
                    <b className={tone(t.net)}>{rp(t.net)}</b>
                    <Verdict v={t.verdict} />
                    <small className="rpt-note">kembalian <Amt v={t.kembalian} /></small>
                    <small className="rpt-note">tekor <Amt v={t.tekor} /></small>
                    <Susulan c={t} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="hint">Net = total kembalian dikurangi total tekor. Positif berarti hemat, negatif berarti boros.</p>
      </div>
    </section>
  )
}

function Saldo({ r }: { r: Report }) {
  const sum = (s: Report['saldo'][number], k: 'seharusnya' | 'pinjaman' | 'tersedia') => s.tabungan.reduce((a, p) => a + num(p[k]), 0)
  const data = {
    labels: r.periods.map((p) => short(p.period)),
    datasets: [
      { label: 'Kantong Sisa', data: r.saldo.map((s) => num(s.sisa)), borderColor: palet[0], backgroundColor: palet[0] },
      { label: 'Tabungan tersedia', data: r.saldo.map((s) => sum(s, 'tersedia')), borderColor: css('--cat-2'), backgroundColor: css('--cat-2') },
      { label: 'Pinjaman belum lunas', data: r.saldo.map((s) => num(s.loans_outstanding)), borderColor: css('--bad'), backgroundColor: css('--bad') },
    ].map((d, i) => (i === 0 ? { ...d, borderColor: css('--cat-1'), backgroundColor: css('--cat-1') } : d)),
  }
  const opts = { ...chartBase(), plugins: { ...chartBase().plugins, tooltip: { callbacks: { label: (c: { dataset: { label?: string }; parsed: { y: number | null } }) => `${c.dataset.label}: ${rp(c.parsed.y ?? 0)}` } } } }

  return (
    <section aria-labelledby="h-saldo" className="hari">
      <div className="sec-head"><h2 id="h-saldo">Perkembangan saldo</h2></div>
      <div className="card">
        <div className="chart-box"><Line data={data} options={opts} aria-label="Grafik perkembangan saldo" /></div>
        <div className="rpt-scroll">
          <table className="rpt">
            <thead>
              <tr>
                <th scope="col">Periode</th><th scope="col">Kantong Sisa</th><th scope="col">Seharusnya</th>
                <th scope="col">Pinjaman</th><th scope="col">Tersedia</th>
              </tr>
            </thead>
            <tbody>
              {r.saldo.map((s, i) => (
                <tr key={s.period}>
                  <th scope="row">
                    {short(s.period)}
                    {r.periods[i]?.status === 'open' && <small className="rpt-note">sementara</small>}
                  </th>
                  <td>{rp(s.sisa)}</td>
                  <td>{rp(sum(s, 'seharusnya'))}</td>
                  <td><span className={sum(s, 'pinjaman') < 0 ? 'bad' : ''}>{rp(sum(s, 'pinjaman'))}</span></td>
                  <td>{rp(sum(s, 'tersedia'))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint">Saldo akhir tiap periode. Tabungan: Seharusnya, Pinjaman, dan Tersedia dijumlahkan dari semua kantong tabungan.</p>
      </div>
    </section>
  )
}

export default function LaporanPage() {
  const [range, setRange] = useState<Range>('6')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [byEvent, setByEvent] = useState(false)
  const [tab, setTab] = useState<'tren' | 'selisih' | 'saldo'>('tren')
  const basis = byEvent ? 'event' : 'record'
  const free = range === 'bebas' && from !== '' && to !== ''

  const { data } = useQuery({
    queryKey: ['report', range, free ? from : '', free ? to : '', basis],
    queryFn: () => fetchReport(free ? { from, to, basis } : { last: range === 'bebas' ? 6 : Number(range), basis }),
  })
  const ok = data && Array.isArray(data.periods) && Array.isArray(data.available_periods)
  const options = ok ? data.available_periods : []

  const pickRange = (v: Range) => {
    if (v === 'bebas' && ok) {
      setFrom(data.range.from)
      setTo(data.range.to)
    }
    setRange(v)
  }

  return (
    <>
      <h1 className="sr-only">Laporan</h1>
      <section className="card" aria-label="Pengaturan laporan">
        <Segmented
          label="Rentang periode"
          value={range}
          onChange={pickRange}
          options={[{ id: '3', label: '3' }, { id: '6', label: '6' }, { id: '12', label: '12' }, { id: 'bebas', label: 'Pilih' }]}
        />
        {range === 'bebas' && ok && (
          <>
            <SelectField label="Dari periode" value={from} onChange={(e) => setFrom(e.target.value)}>
              {options.map((p) => <option key={p.period} value={p.period}>{periodLabel(p.period)}</option>)}
            </SelectField>
            <SelectField label="Sampai periode" value={to} onChange={(e) => setTo(e.target.value)}>
              {options.map((p) => <option key={p.period} value={p.period}>{periodLabel(p.period)}</option>)}
            </SelectField>
          </>
        )}
        <Switch
          label="Tampilkan menurut tanggal kejadian"
          hint="Catatan susulan dipindah ke periode tanggal aslinya. Hanya tampilan, ringkasan periode tidak berubah."
          checked={byEvent}
          onChange={setByEvent}
        />
      </section>

      {!ok && <LaporanSkeleton />}
      {ok && data.needs.length === 0 && (
        <EmptyState icon="chart" title="Belum ada data untuk dilaporkan" hint="Laporan muncul setelah ada periode yang ditutup." />
      )}
      {ok && data.needs.length > 0 && (
        <>
          <section className="card" aria-label="Bagian laporan">
            <Segmented
              label="Bagian laporan"
              value={tab}
              onChange={setTab}
              options={[{ id: 'tren', label: 'Tren' }, { id: 'selisih', label: 'Selisih' }, { id: 'saldo', label: 'Saldo' }]}
            />
          </section>
          <div key={tab} className="swap-in">
            {tab === 'tren' && <Trend r={data} />}
            {tab === 'selisih' && <Selisih r={data} />}
            {tab === 'saldo' && <Saldo r={data} />}
          </div>
        </>
      )}
    </>
  )
}
