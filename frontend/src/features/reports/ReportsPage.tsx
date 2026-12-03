import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Tooltip,
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'
import { fetchReport, type Report, type ReportCell } from '@/api/api'
import Icon from '@/components/Icon'
import { shortPeriod as short } from '@/lib/format'
import { rp } from '@/lib/money'
import { categoryPalette } from '@/lib/theme'
import { Amt, Chip, EmptyState, ErrorState, MonthStepper, PageTitle, Segmented, Switch } from '@/components/ui'
import { ReportsSkeleton } from '@/components/Skeletons'

ChartJS.register(BarElement, CategoryScale, Legend, LinearScale, LineElement, PointElement, Tooltip)

type Range = '3' | '6' | '12' | 'bebas'

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || 'currentColor'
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
  const { t } = useTranslation()
  if (!c.backdated_count) return null
  return <small className="rpt-note">{t('reports.backdated', { count: c.backdated_count })} · <Amt v={c.backdated_amount} tap /></small>
}

function PeriodHead({ r }: { r: Report }) {
  const { t } = useTranslation()
  return (
    <>
      {r.periods.map((p) => (
        <th key={p.period} scope="col">
          {short(p.period)}
          {p.status === 'open' && <small className="rpt-note">{t('reports.provisional')}</small>}
        </th>
      ))}
    </>
  )
}

function Verdict({ v }: { v: ReportCell['verdict'] }) {
  const { t } = useTranslation()
  if (v === 'on_budget') return <small className="rpt-note">{t('reports.balanced')}</small>
  return <Chip tone={v === 'under_budget' ? 'accent' : 'bad'}>{v === 'under_budget' ? t('reports.saving') : t('reports.overspending')}</Chip>
}

function Trend({ r, table, more }: SectionProps) {
  const { t } = useTranslation()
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
  const opts = { ...base, plugins: { legend: { ...base.plugins.legend, display: r.needs.length <= 8 }, tooltip: { callbacks: { label: (c: { dataset: { label?: string }; parsed: { y: number | null } }) => `${c.dataset.label}: ${t('reports.tokenCount', { count: c.parsed.y ?? 0 })}` } } } }

  return (
    <section aria-labelledby="h-trend" className="section-group">
      <div className="sec-head"><h2 id="h-trend">{t('reports.trendHead')}</h2></div>
      <div className="card">
        {!table && <div className="chart-box"><Bar data={data} options={opts} aria-label={t('reports.trendChart')} /></div>}
        {table && <div className="rpt-scroll">
          <table className="rpt">
            <thead><tr><th scope="col">{t('nav.needs')}</th><PeriodHead r={r} /></tr></thead>
            <tbody>
              {r.needs.map((n) => (
                <tr key={n.need_id ?? 'lain'}>
                  <th scope="row"><span className="rpt-name">{n.need_id ? <Link to={`/needs/${n.need_id}`}>{n.name}</Link> : n.name}</span></th>
                  {n.cells.map((c) => (
                    <td key={c.period}>
                      <b>{c.used_tokens}</b>{n.need_id !== null && <span> / {c.allotment_tokens}</span>}
                      {c.extra_tokens > 0 && <small className="rpt-note">{t('reports.extra', { count: c.extra_tokens })}</small>}
                      <Backdated c={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>}
        {table ? <p className="hint">{t('reports.trendHint')}</p> : <Link to={more} className="btn wide soft">{t('reports.seeTable')}<Icon name="chev" /></Link>}
      </div>
    </section>
  )
}

function Variance({ r, table, more }: SectionProps) {
  const { t } = useTranslation()
  const data = {
    labels: r.periods.map((p) => short(p.period)),
    datasets: [{
      label: t('reports.netVariance'),
      data: r.totals.map((tt) => num(tt.net)),
      backgroundColor: r.totals.map((tt) => (num(tt.net) >= 0 ? css('--good') : css('--bad'))),
      borderRadius: 4,
    }],
  }
  const opts = { ...chartBase(), plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c: { parsed: { y: number | null } }) => rp(c.parsed.y ?? 0) } } } }
  const tone = (v: string) => (num(v) > 0 ? 'good' : num(v) < 0 ? 'bad' : '')

  return (
    <section aria-labelledby="h-variance" className="section-group">
      <div className="sec-head"><h2 id="h-variance">{t('reports.varianceHead')}</h2></div>
      <div className="card">
        {!table && <div className="chart-box"><Bar data={data} options={opts} aria-label={t('reports.varianceChart')} /></div>}
        {table && <div className="rpt-scroll">
          <table className="rpt">
            <thead><tr><th scope="col">{t('nav.needs')}</th><PeriodHead r={r} /></tr></thead>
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
                <th scope="row">{t('reports.total')}</th>
                {r.totals.map((tt) => (
                  <td key={tt.period}>
                    <b className={tone(tt.net)}>{rp(tt.net)}</b>
                    <Verdict v={tt.verdict} />
                    <small className="rpt-note">{t('reports.change')} <Amt v={tt.change} /></small>
                    <small className="rpt-note">{t('reports.shortfall')} <Amt v={tt.shortfall} /></small>
                    <Backdated c={tt} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>}
        {table ? <p className="hint">{t('reports.varianceHint')}</p> : <Link to={more} className="btn wide soft">{t('reports.seeTable')}<Icon name="chev" /></Link>}
      </div>
    </section>
  )
}

function Balance({ r, table, more }: SectionProps) {
  const { t } = useTranslation()
  const sum = (s: Report['balances'][number], k: 'expected' | 'loan' | 'available') => s.savings.reduce((a, p) => a + num(p[k]), 0)
  const data = {
    labels: r.periods.map((p) => short(p.period)),
    datasets: [
      { label: t('pockets.groups.leftover.title'), data: r.balances.map((s) => num(s.leftover)), borderColor: categoryPalette[0], backgroundColor: categoryPalette[0] },
      { label: t('reports.availableSavings'), data: r.balances.map((s) => sum(s, 'available')), borderColor: css('--cat-2'), backgroundColor: css('--cat-2') },
      { label: t('reports.loansOutstanding'), data: r.balances.map((s) => num(s.loans_outstanding)), borderColor: css('--bad'), backgroundColor: css('--bad') },
    ].map((d, i) => (i === 0 ? { ...d, borderColor: css('--cat-1'), backgroundColor: css('--cat-1') } : d)),
  }
  const opts = { ...chartBase(), plugins: { ...chartBase().plugins, tooltip: { callbacks: { label: (c: { dataset: { label?: string }; parsed: { y: number | null } }) => `${c.dataset.label}: ${rp(c.parsed.y ?? 0)}` } } } }

  return (
    <section aria-labelledby="h-balance" className="section-group">
      <div className="sec-head"><h2 id="h-balance">{t('reports.balanceHead')}</h2></div>
      <div className="card">
        {!table && <div className="chart-box"><Line data={data} options={opts} aria-label={t('reports.balanceChart')} /></div>}
        {table && <div className="rpt-scroll">
          <table className="rpt">
            <thead>
              <tr>
                <th scope="col">{t('nav.period')}</th><th scope="col">{t('pockets.groups.leftover.title')}</th><th scope="col">{t('reports.expected')}</th>
                <th scope="col">{t('reports.loan')}</th><th scope="col">{t('reports.available')}</th>
              </tr>
            </thead>
            <tbody>
              {r.balances.map((s, i) => (
                <tr key={s.period}>
                  <th scope="row">
                    {short(s.period)}
                    {r.periods[i]?.status === 'open' && <small className="rpt-note">{t('reports.provisional')}</small>}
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
        {table ? <p className="hint">{t('reports.balanceHint')}</p> : <Link to={more} className="btn wide soft">{t('reports.seeTable')}<Icon name="chev" /></Link>}
      </div>
    </section>
  )
}

type Section = 'trend' | 'variance' | 'balance'
const sectionList: Section[] = ['trend', 'variance', 'balance']
// Old section values in the URL (/laporan/tren) are mapped to the new values.
const LEGACY_SECTION: Record<string, Section> = { tren: 'trend', selisih: 'variance', saldo: 'balance' }

/** The view choice is kept in the URL so the detail page loads the same data as its parent. */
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
  const { t } = useTranslation()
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
      <PageTitle title={t('nav.reports')} hint={t('reports.hint')} />
      <section className="card" aria-label={t('reports.settings')}>
        <Segmented
          label={t('reports.range')}
          value={v.range}
          onChange={pickRange}
          options={[{ id: '3', label: t('reports.months', { count: 3 }) }, { id: '6', label: t('reports.months', { count: 6 }) }, { id: '12', label: t('reports.months', { count: 12 }) }, { id: 'bebas', label: t('reports.pick') }]}
        />
        {v.range === 'bebas' && data && (
          <>
            <MonthStepper label={t('reports.from')} value={v.from} min={minP} max={v.to || maxP} onChange={(x) => v.patch({ from: x })} />
                        <MonthStepper label={t('reports.until')} value={v.to} min={v.from || minP} max={maxP} onChange={(x) => v.patch({ to: x })} />
          </>
        )}
        <Switch label={t('reports.byEvent')} checked={v.byEvent} onChange={(c) => v.patch({ basis: c ? 'event' : null })} />
      </section>

      {v.failed && <ErrorState onRetry={v.retry} retrying={v.retrying} />}
      {!v.loaded && !v.failed && <ReportsSkeleton />}
      {data && data.needs.length === 0 && (
        <EmptyState icon="chart" title={t('reports.emptyTitle')} hint={t('reports.emptyHint')} />
      )}
      {data && data.needs.length > 0 && (
        <>
          <section className="card" aria-label={t('reports.sections')}>
            <Segmented
              label={t('reports.sections')}
              value={tab}
              onChange={setTab}
              options={[{ id: 'trend', label: t('reports.tabTrend') }, { id: 'variance', label: t('reports.tabVariance') }, { id: 'balance', label: t('reports.tabBalance') }]}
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

/** Detail page: the full table of one report section, with the view choice from the parent page. */
export function ReportDetailPage() {
  const { t } = useTranslation()
  const raw = useParams().section ?? ''
  const section = (LEGACY_SECTION[raw] ?? raw) as Section
  const v = useReportView()
  if (!sectionList.includes(section)) return <EmptyState icon="chart" title={t('reports.unknownSection')}><Link to="/reports" className="btn soft">{t('reports.backToReports')}<Icon name="chev" /></Link></EmptyState>
  if (v.failed) return <ErrorState onRetry={v.retry} retrying={v.retrying} />
  if (!v.loaded) return <ReportsSkeleton />
  const { data } = v
  if (!data || data.needs.length === 0) return <EmptyState icon="chart" title={t('reports.emptyTitle')} hint={t('reports.emptyHint')} />
  return (
    <>
      <PageTitle title={t(`reports.sectionTitle.${section}`)} />
      <div key={section} className="swap-in">
        {section === 'trend' && <Trend r={data} table more="" />}
        {section === 'variance' && <Variance r={data} table more="" />}
        {section === 'balance' && <Balance r={data} table more="" />}
      </div>
    </>
  )
}