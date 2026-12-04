import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Icon from '@/components/Icon'
import { groups, normalizeKind } from '@/features/pockets/pocketGroups'
import { periodLabel, rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'
import type { ClosingSummary } from '@/api/api'

function Stat({ label, value, icon = 'coin', n = 0 }: { label: string; value: string; icon?: string; n?: number }) {
  return (
    <li className="row" style={tone(categoryPalette[n % categoryPalette.length])}>
      <span className="tile-ic"><Icon name={icon as never} /></span>
      <span className="row-main"><strong>{label}</strong></span>
      <b className="row-amt">{rp(value)}</b>
    </li>
  )
}

export function BalanceRows({ pockets, showOpening = false }: { pockets: ClosingSummary['pockets']; showOpening?: boolean }) {
  const { t } = useTranslation()
  return (
    <ul className="rows">
      {pockets.map((p, n) => (
        <li key={`${p.kind}-${p.pocket}`} className="row" style={tone(categoryPalette[n % categoryPalette.length])}>
          <span className="tile-ic"><Icon name="wallet" /></span>
          <Link to={normalizeKind(p.kind) in groups ? `/pockets/${normalizeKind(p.kind)}` : '/savings'} className="row-main row-link">
            <strong>{p.pocket}</strong>
            {showOpening && <small>{t('period.opening', { amount: rp(p.opening) })}</small>}
          </Link>
          <b className="row-amt">{rp(p.closing)}</b>
        </li>
      ))}
    </ul>
  )
}
/** Summary of one period; used by the Close Month preview and history snapshots. */
export default function PeriodSummary({ s, balanceHref }: { s: ClosingSummary; balanceHref?: string }) {
  const { t } = useTranslation()
  const top = [...s.pockets].sort((a, b) => Number(b.closing) - Number(a.closing)).slice(0, 4)
  const delta = s.comparison ? Number(s.spending_total) - Number(s.comparison.spending_total) : 0

  return (
    <>
      <section className="balance" aria-label={t('period.summaryLabel')}>
        <div>
          <p className="lbl">{t('period.spendingOf', { period: periodLabel(s.period) })}</p>
          <p className="amt">{rp(s.spending_total)}</p>
        </div>
        <p className="lbl">
          {s.comparison
            ? t(delta === 0 ? 'period.compareSame' : delta > 0 ? 'period.compareUp' : 'period.compareDown', { amount: rp(Math.abs(delta)), period: periodLabel(s.comparison.period) })
            : t('period.noPrevious')}
        </p>
      </section>

      <section aria-labelledby="h-summary" className="section-group">
        <div className="sec-head"><h2 id="h-summary">{t('period.summary')}</h2></div>
        <ul className="rows">
          <Stat label={t('period.income')} value={s.income} icon="plus" n={0} />
          <Stat label={t('period.changeToLeftover')} value={s.change} icon="restore" n={1} />
          <Stat label={t('period.shortfallUsed')} value={s.shortfall_used} icon="alert" n={2} />
          <Stat label={t('period.loansTaken')} value={s.loans_taken} icon="out" n={3} />
          <Stat label={t('period.loansRepaid')} value={s.loans_repaid} icon="up" n={4} />
          <Stat label={t('period.loansOutstanding')} value={s.loans_outstanding} icon="clock" n={5} />
        </ul>
      </section>

      <section aria-labelledby="h-category" className="section-group">
        <div className="sec-head"><h2 id="h-category">{t('period.byCategory')}</h2></div>
        {s.spending_by_category.length === 0 ? (
          <p className="hint">{t('period.noSpending')}</p>
        ) : (
          <ul className="rows">
            {s.spending_by_category.map((c, n) => (
              <li key={c.category} className="row" style={tone(categoryPalette[n % categoryPalette.length])}>
                <span className="tile-ic"><Icon name="tag" /></span>
                <Link to={`/history?q=${encodeURIComponent(c.category)}&month=${s.period}`} className="row-main row-link"><strong>{c.category}</strong></Link>
                <b className="row-amt">{rp(c.total)}</b>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="h-balance" className="section-group">
        <div className="sec-head"><h2 id="h-balance">{t('period.balanceTitle')}</h2></div>
        <BalanceRows pockets={balanceHref ? top : s.pockets} />
        {balanceHref && s.pockets.length > top.length && (
                  <Link to={balanceHref} className="btn wide soft">{t('period.seeAllPockets', { count: s.pockets.length })}<Icon name="chev" /></Link>
        )}
      </section>
      {s.bills.length > 0 && (
        <section aria-labelledby="h-bill" className="section-group">
                  <div className="sec-head"><h2 id="h-bill">{t('period.fixedCosts')}</h2></div>
          <ul className="rows">
            {s.bills.map((b) => (
              <li key={b.name} className="row" style={tone(categoryPalette[0])}>
                <span className="tile-ic"><Icon name="calendar" /></span>
                <span className="row-main"><strong>{b.name}</strong></span>
                {b.paid ? (b.paid_amount && <b className="row-amt">{rp(b.paid_amount)}</b>) : <span className="row-val">{t('period.unpaid')}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {s.closing && (
        <section aria-labelledby="h-close" className="section-group">
          <div className="sec-head"><h2 id="h-close">{t('period.atClose')}</h2></div>
          <ul className="rows">
            {s.closing.leftover_moved.map((m) => (
              <li key={m.pocket} className="row" style={tone(categoryPalette[0])}>
                <span className="tile-ic"><Icon name="restore" /></span>
                <span className="row-main"><strong>{t('period.leftoverMoved', { pocket: m.pocket })}</strong></span>
                <b className="row-amt">{rp(m.amount)}</b>
              </li>
            ))}
            {s.closing.main_buckets.map((m) => (
              <li key={m.pocket} className="row" style={tone(categoryPalette[1])}>
                <span className="tile-ic"><Icon name="swap" /></span>
                <span className="row-main"><strong>{t('period.mainMoved', { pocket: m.pocket })}</strong></span>
                <b className="row-amt">{rp(m.amount)}</b>
              </li>
            ))}
            <Stat label={t('period.carried')} value={s.closing.main_carried} icon="wallet" n={1} />
          </ul>
        </section>
      )}

      {s.unpaid_token_bills && s.unpaid_token_bills.length > 0 && (
        <p className="hint">
          {t('period.unpaidAtClose', { names: s.unpaid_token_bills.map((b) => b.name).join(', ') })}
        </p>
      )}
    </>
  )
}
