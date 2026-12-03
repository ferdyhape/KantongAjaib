import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import {
  BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Tooltip,
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'
import { fetchReport, type Report, type ReportCell } from '@/api/api'
import Icon from '@/components/Icon'
import { periodLabel, rp } from '@/lib/money'
import { categoryPalette } from '@/lib/theme'
import { Amt, Chip, EmptyState, ErrorState, MonthStepper, PageTitle, Segmented, Switch } from '@/components/ui'
import { ReportsSkeleton } from '@/components/Skeletons'

ChartJS.register(BarElement, CategoryScale, Legend, LinearScale, LineElement, PointElement, Tooltip)

type Range = '3' | '6' | '12' | 'bebas'

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || 'currentColor'
const short = (key: string) => `${periodLabel(key).slice(0, 3)} ${key.slice(2, 4)}`
const num = (v: string) => Number(v) || 0
const clip = (s: string, n = 22) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

type SectionProps = { r: Report; table: boolean; more: string }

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

function Backdated({ c }: { c: Pick<ReportCell, 'backdated_count' | 'backdated_amount'> }) {
  if (!c.backdated_count) return null
  return <small className="rpt-note">{c.backdated_count} susulan · <Amt v={c.backdated_amount} tap /></small>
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
  if (v === 'on_budget') return <small className="rpt-note">seimbang</small>
  return <Chip tone={v === 'under_budget' ? 'accent' : 'bad'}>{v === 'under_budget' ? 'Hemat' : 'Boros'}</Chip>
}

function Trend({ r, table, more }: SectionProps) {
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
    <section aria-labelledby="h-trend" className="section-group">
      <div className="sec-head"><h2 id="h-trend">Token terpakai per kebutuhan</h2></div>
      <div className="card">
        {!table && <div className="chart-box"><Bar data={data} options={opts} aria-label="Grafik token terpakai per kebutuhan" /></div>}
        {table && <div className="rpt-scroll">
          <table className="rpt">
            <thead><tr><th scope="col">Kebutuhan</th><PeriodHead r={r} /></tr></thead>
            <tbody>
              {r.needs.map((n) => (
                <tr key={n.need_id ?? 'lain'}>
                  <th scope="row"><span className="rpt-name">{n.need_id ? <Link to={`/needs/${n.need_id}`}>{n.name}</Link> : n.name}</span></th>
                  {n.cells.map((c) => (
                    <td key={c.period}>
                      <b>{c.used_tokens}</b>{n.need_id !== null && <span> / {c.allotment_tokens}</span>}
                      {c.extra_tokens > 0 && <small className="rpt-note">+{c.extra_tokens} tambahan</small>}
                      <Backdated c={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>}
        {table ? <p className="hint">Angka kiri: token terpakai dari jatah. Angka kanan: jatah periode itu. Token tambahan dihitung terpisah.</p> : <Link to={more} className="btn wide soft">Lihat tabel rincian<Icon name="chev" /></Link>}
      </div>
    </section>
  )
}

function Variance({ r, table, more }: SectionProps) {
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
    <section aria-labelledby="h-variance" className="section-group">
      <div className="sec-head"><h2 id="h-variance">Pola selisih: hemat atau boros</h2></div>
      <div className="card">
        {!table && <div className="chart-box"><Bar data={data} options={opts} aria-label="Grafik net selisih per periode" /></div>}
        {table && <div className="rpt-scroll">
          <table className="rpt">
            <thead><tr><th scope="col">Kebutuhan</th><PeriodHead r={r} /></tr></thead>
            <tbody>
              {r.needs.map((n) => (
                <tr key={n.need_id ?? 'lain'}>
                  <th scope="row"><span className="rpt-name">{n.need_id ? <Link to={`/needs/${n.need_id}`}>{n.name}</Link> : n.name}</span></th>
                  {n.cells.map((c) => (
                    <td key={c.period}>
                      <b className={tone(c.net)}>{rp(c.net)}</b>
                      <Verdict v={c.verdict} />
                      <Backdated c={c} />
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
                    <small className="rpt-note">kembalian <Amt v={                    t.change} /></small>
                                        <small className="rpt-note">tekor <Amt v={t.shortfall} /></small>
                    <Backdated c={t} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>}
        {table ? <p className="hint">Net = total kembalian dikurangi total tekor. Positif berarti hemat, negatif berarti boros.</p> : <Link to={more} className="btn wide soft">Lihat tabel rincian<Icon name="chev" /></Link>}
      </div>
    </section>
  )
}

function Balance({ r, table, more }: SectionProps) {
  const sum = (s: Report['balances'][number], k: 'expected' | 'loan' | 'available') => s.savings.reduce((a, p) => a + num(p[k]), 0)
  const data = {
    labels: r.periods.map((p) => short(p.period)),
    datasets: [
      { label: 'Kantong Sisa', data: r.balances.map((s) => num(s.leftover)), borderColor: categoryPalette[0], backgroundColor: categoryPalette[0] },
      { label: 'Tabungan tersedia', data: r.balances.map((s) => sum(s, 'available')), borderColor: css('--cat-2'), backgroundColor: css('--cat-2') },
      { label: 'Pinjaman belum lunas', data: r.balances.map((s) => num(s.loans_outstanding)), borderColor: css('--bad'), backgroundColor: css('--bad') },
    ].map((d, i) => (i === 0 ? { ...d, borderColor: css('--cat-1'), backgroundColor: css('--cat-1') } : d)),
  }
  const opts = { ...chartBase(), plugins: { ...chartBase().plugins, tooltip: { callbacks: { label: (c: { dataset: { label?: string }; parsed: { y: number | null } }) => `${c.dataset.label}: ${rp(c.parsed.y ?? 0)}` } } } }

  return (
    <section aria-labelledby="h-balance" className="section-group">
      <div className="sec-head"><h2 id="h-balance">Perkembangan saldo</h2></div>
      <div className="card">
        {!table && <div className="chart-box"><Line data={data} options={opts} aria-label="Grafik perkembangan saldo" /></div>}
        {table && <div className="rpt-scroll">
          <table className="rpt">
            <thead>
              <tr>
                <th scope="col">Periode</th><th scope="col">Kantong Sisa</th><th scope="col">Seharusnya</th>
                <th scope="col">Pinjaman</th><th scope="col">Tersedia</th>
              </tr>
            </thead>
            <tbody>
              {r.balances.map((s, i) => (
                <tr key={s.period}>
                  <th scope="row">
                    {short(s.period)}
                    {r.periods[i]?.status === 'open' && <small className="rpt-note">sementara</small>}
                  </th>
                  <td>{rp(s.leftover)}</td>
                  <td>{rp(sum(s, 'expected'))}</td>
                  <td><span className={sum(s, 'loan') < 0 ? 'bad' : ''}>{rp(sum(s, 'loan'))}</span></td>
                  <td>{rp(sum(s, 'available'))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>}
        {table ? <p className="hint">Saldo akhir tiap periode. Tabungan: Seharusnya, Pinjaman, dan Tersedia dijumlahkan dari semua kantong tabungan.</p> : <Link to={more} className="btn wide soft">Lihat tabel rincian<Icon name="chev" /></Link>}
      </div>
    </section>
  )
}

type Section = 'trend' | 'variance' | 'balance'
const sectionList: Section[] = ['trend', 'variance', 'balance']
// Nilai bagian lama di URL (/laporan/tren) dipetakan ke nilai baru.
const LEGACY_SECTION: Record<string, Section> = { tren: 'trend', selisih: 'variance', saldo: 'balance' }
const sectionTitle: Record<Section, string> = { trend: 'Tren token', variance: 'Selisih hemat/boros', balance: 'Saldo' }

/** Pilihan tampilan disimpan di URL agar halaman rincian memuat data yang sama dengan induknya. */
function useReportView() {
  const [params, setParams] = useSearchParams()
  const r = params.get('r')
  const range: Range = r === '3' || r === '12' || r === 'bebas' ? r : '6'
  const from = params.get('from') ?? ''
  const to = params.get('to') ?? ''
  const byEvent = params.get('basis') === 'event'
  const free = range === 'bebas' && from !== '' && to !== ''
  const basis = byEvent ? 'event' : 'record'
  const patch = (o: Record<string, string | null>) =>
    setParams((prev) => {
      const n = new URLSearchParams(prev)
      for (const [k, v] of Object.entries(o)) { if (v) n.set(k, v); else n.delete(k) }
      return n
    }, { replace: true })
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ['report', range, free ? from : '', free ? to : '', basis],
    queryFn: () => fetchReport(free ? { from, to, basis } : { last: range === 'bebas' ? 6 : Number(range), basis }),
  })
  const ok = !!data && Array.isArray(data.periods) && Array.isArray(data.available_periods)
  const failed = isError && !data
  return { params, range, from, to, byEvent, patch, data: ok ? data : undefined, loaded: !!data, failed, retry: () => refetch(), retrying: isFetching }
}

export default function ReportsPage() {
  const v = useReportView()
  const [tab, setTab] = useState<Section>('trend')
  const { data } = v
  const options = data ? data.available_periods : []
  const keys = options.map((p) => p.period).sort()
  const minP = keys[0]
  const maxP = keys[keys.length - 1]
  const more = `/reports/${tab}?${v.params}`

  const pickRange = (r: Range) => {
    if (r === 'bebas' && data) v.patch({ r, from: data.range.from, to: data.range.to })
    else v.patch({ r: r === '6' ? null : r, from: null, to: null })
  }

  return (
    <>
      <PageTitle title="Laporan" hint="Ringkasan pemasukan dan pengeluaran" />
      <section className="card" aria-label="Pengaturan laporan">
        <Segmented
          label="Rentang periode"
          value={v.range}
          onChange={pickRange}
          options={[{ id: '3', label: '3 bln' }, { id: '6', label: '6 bln' }, { id: '12', label: '12 bln' }, { id: 'bebas', label: 'Pilih' }]}
        />
        {v.range === 'bebas' && data && (
          <>
            <MonthStepper label="Dari" value={v.from} min={minP} max={v.to || maxP} onChange={(x) => v.patch({ from: x })} />
            <MonthStepper label="Sampai" value={v.to} min={v.from || minP} max={maxP} onChange={(x) => v.patch({ to: x })} />
          </>
        )}
        <Switch label="Menurut tanggal kejadian" checked={v.byEvent} onChange={(c) => v.patch({ basis: c ? 'event' : null })} />
      </section>

      {v.failed && <ErrorState onRetry={v.retry} retrying={v.retrying} />}
      {!v.loaded && !v.failed && <ReportsSkeleton />}
      {data && data.needs.length === 0 && (
        <EmptyState icon="chart" title="Belum ada data untuk dilaporkan" hint="Laporan muncul setelah ada periode yang ditutup." />
      )}
      {data && data.needs.length > 0 && (
        <>
          <section className="card" aria-label="Bagian laporan">
            <Segmented
              label="Bagian laporan"
              value={tab}
              onChange={setTab}
              options={[{ id: 'trend', label: 'Tren' }, { id: 'variance', label: 'Selisih' }, { id: 'balance', label: 'Saldo' }]}
            />
          </section>
          <div key={tab} className="swap-in">
            {tab === 'trend' && <Trend r={data} table={false} more={more} />}
            {tab === 'variance' && <Variance r={data} table={false} more={more} />}
            {tab === 'balance' && <Balance r={data} table={false} more={more} />}
          </div>
        </>
      )}
    </>
  )
}

/** Halaman rincian: tabel lengkap satu bagian laporan, dengan pilihan tampilan dari halaman induk. */
export function ReportDetailPage() {
  const raw = useParams().section ?? ''
  const section = (LEGACY_SECTION[raw] ?? raw) as Section
  const v = useReportView()
  if (!sectionList.includes(section)) return <EmptyState icon="chart" title="Bagian laporan tidak dikenal"><Link to="/reports" className="btn soft">Kembali ke Laporan<Icon name="chev" /></Link></EmptyState>
  if (v.failed) return <ErrorState onRetry={v.retry} retrying={v.retrying} />
  if (!v.loaded) return <ReportsSkeleton />
  const { data } = v
  if (!data || data.needs.length === 0) return <EmptyState icon="chart" title="Belum ada data untuk dilaporkan" hint="Laporan muncul setelah ada periode yang ditutup." />
  return (
    <>
      <PageTitle title={sectionTitle[section]} />
      <div key={section} className="swap-in">
        {section === 'trend' && <Trend r={data} table more="" />}
        {section === 'variance' && <Variance r={data} table more="" />}
        {section === 'balance' && <Balance r={data} table more="" />}
      </div>
    </>
  )
}