import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useOutletContext } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchBills, fetchClosingPreview, fetchNeeds, fetchPockets, type Pocket } from '@/api/api'
import Icon from '@/components/Icon'
import { Amt, ErrorState, PageTitle } from '@/components/ui'
import { HomePocketsSkeleton, SkRows } from '@/components/Skeletons'
import { rp as fmt } from '@/lib/money'
import { groups } from '@/features/pockets/pocketGroups'
import RecentTransactions from '@/features/transactions/TxnList'
import { categoryPalette, tokenPalette, tone } from '@/lib/theme'
import { QuickTokenButton, quickNeeds, tokensLeftNote, useQuickToken } from './QuickToken'
import type { ShellContext } from '@/app/Shell'

const rp = (n: number) => (n < 0 ? `-${fmt(-n)}` : fmt(n))

export default function HomePage() {
  const { t } = useTranslation()
  const pocketsQ = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const needsQ = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const billsQ = useQuery({ queryKey: ['bills'], queryFn: fetchBills })
  const closingQ = useQuery({ queryKey: ['closing-preview'], queryFn: fetchClosingPreview })
  const pockets = pocketsQ.data ?? []
  const needs = needsQ.data ?? []
  const bills = billsQ.data
  const closing = closingQ.data
  const isPending = pocketsQ.isPending || needsQ.isPending || billsQ.isPending || closingQ.isPending
  const { openRecord } = useOutletContext<ShellContext>()
  const quickToken = useQuickToken(openRecord)
  const quick = quickNeeds(needs)

  const unpaid = bills?.bills?.filter((b) => !b.paid).length ?? 0
  const late = bills?.bills?.filter((b) => !b.paid && b.days_left < 0).length ?? 0
  const lateTop = bills?.bills?.filter((b) => !b.paid && b.days_left < 0).sort((a, b) => a.days_left - b.days_left)[0]
  const [lateHidden, setLateHidden] = useState(() => sessionStorage.getItem('late-bills-hidden') === '1')
  const total = pockets.reduce((s, p) => s + Number(p.balance), 0)
  const direct = new Set(needs.filter((n) => n.pay_method === 'direct').map((n) => n.name))
  const live = pockets.filter((p) => !p.archived)
  const sum = (list: Pocket[]) => list.reduce((s, p) => s + Number(p.balance), 0)
  const ofKind = (k: Pocket['kind']) => live.filter((p) => p.kind === k && !(k === 'token' && direct.has(p.name)))
  const tokens = ofKind('token')
  const savings = ofKind('savings')
  const pocketCards = [
    { to: '/pockets/main', title: t('pockets.groups.main.title'), note: t('pockets.groups.main.note'), icon: groups.main.icon, amount: sum(ofKind('main')), show: true },
    { to: '/pockets/token', title: t('pockets.groups.token.title'), note: t('home.needsCount', { count: tokens.length }), icon: groups.token.icon, amount: sum(tokens), show: true },
    { to: '/pockets/leftover', title: t('pockets.groups.leftover.title'), note: t('home.leftoverNote'), icon: groups.leftover.icon, amount: sum(ofKind('leftover')), show: ofKind('leftover').length > 0 },
    { to: ofKind('shortfall').length ? '/pockets/shortfall' : '/needs', title: t('pockets.groups.shortfall.title'), note: ofKind('shortfall').length ? t('home.shortfallNote') : t('home.shortfallNone'), icon: groups.shortfall.icon, amount: sum(ofKind('shortfall')), show: true },
    { to: '/savings', title: t('home.savingsTitle'), note: t('home.savingsCount', { count: savings.length }), icon: 'bag' as const, amount: sum(savings), show: true },
  ].filter((g) => g.show)
  return (
    <>
      <PageTitle title={t('nav.home')} hint={t('home.hint')} />
      {late > 0 && !lateHidden && (
        <div className="alert-bar" role="alert">
          <Link to={lateTop ? `/bills?pay=${lateTop.need_id}` : '/bills'} className="alert-link">
            <Icon name="alert" />
            <span>
              <strong>{t('home.lateBills', { count: late })}</strong>
              {lateTop && <small className="alert-sub">{t('home.payLate', { name: lateTop.name, days: -lateTop.days_left })}</small>}
            </span>
          </Link>
          <button type="button" className="round small" aria-label={t('home.hideAlert')} onClick={() => { sessionStorage.setItem('late-bills-hidden', '1'); setLateHidden(true) }}><Icon name="close" /></button>
        </div>
      )}
      <section className="balance" aria-label={t('home.totalLabel')}>
        <button type="button" className="jump" aria-label={t('home.totalJump')} onClick={() => document.getElementById('h-pockets')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          <p className="lbl">{t('home.totalLabel')}</p>
          {isPending ? <span className="skeleton skel-amt" aria-label={t('home.loadingBalance')} /> : <p className="amt">{pocketsQ.isError ? '—' : rp(total)}</p>}
        </button>
        <div className="acts">
          <button type="button" className="act" onClick={() => openRecord()}><i><Icon name="pencil" /></i>{t('home.record')}</button>
          <Link to="/savings" className="act"><i><Icon name="swap" /></i>{t('home.move')}</Link>
          <Link to="/history" className="act"><i><Icon name="clock" /></i>{t('home.history')}</Link>
        </div>
      </section>

      {!isPending && quick.length > 0 && (
        <section aria-labelledby="h-quick" className="section-group">
          <div className="sec-head">
            <h2 id="h-quick">{t('home.quickTitle')}</h2>
          </div>
          <ul className="rows">
            {quick.slice(0, 3).map((n) => (
              <li key={n.id} className="row" style={tone(tokenPalette[n.id % tokenPalette.length])}>
                <span className="tile-ic"><Icon name="coin" /></span>
                <button type="button" className="row-main row-btn" onClick={() => openRecord({ needId: n.id })} aria-label={t('home.quickEdit', { name: n.name })}>
                  <strong>{n.name}</strong>
                  <small>{[t('home.perToken', { amount: rp(Number(n.token_value)) }), tokensLeftNote(t, n)].filter(Boolean).join(' · ')}</small>
                </button>
                <QuickTokenButton need={n} run={quickToken.run} busy={quickToken.busyId === n.id} />
              </li>
            ))}
          </ul>
          {quickToken.gate}
        </section>
      )}

      {isPending ? <SkRows n={3} link /> : <div className="rows">
        <Link to="/allotment" className="link-row">
          <span className="tile-ic sm"><Icon name="wallet" /></span>
          <span className="row-main">
            <strong>{t('home.allotmentLink')}</strong>
          </span>
          <Icon name="chev" />
        </Link>
  
        {bills?.bills?.length ? (
          <Link to="/bills" className="link-row">
            <span className="tile-ic sm"><Icon name="calendar" /></span>
            <span className="row-main">
              <strong>{t('home.billsLink')}</strong>
            </span>
            {unpaid > 0 && <span className="count-badge" aria-label={t('home.unpaidBadge', { count: unpaid })}>{unpaid > 9 ? '9+' : unpaid}</span>}
            <Icon name="chev" />
          </Link>
        ) : null}
  
        {closing?.target?.closable && (
          <Link to="/period-close" className="link-row">
            <span className="tile-ic sm"><Icon name="lock" /></span>
            <span className="row-main">
              <strong>{t('home.closeLink', { period: closing.target.period })}</strong>
            </span>
            <Icon name="chev" />
          </Link>
        )}
      </div>}

      <nav className="shortcuts" aria-label={t('home.shortcuts')}>
        <Link to="/reports"><i><Icon name="chart" /></i>{t('nav.reports')}</Link>
        <Link to="/log"><i><Icon name="swap" /></i>{t('home.logShort')}</Link>
        <Link to="/period-history"><i><Icon name="calendar" /></i>{t('nav.periodHistory')}</Link>
      </nav>

      <section aria-labelledby="h-pockets" className="section-group">
        <div className="sec-head">
          <h2 id="h-pockets">{t('nav.pocket')}</h2>
        </div>
        {isPending ? (
          <HomePocketsSkeleton />
        ) : pocketsQ.isError ? (
          <ErrorState onRetry={() => pocketsQ.refetch()} retrying={pocketsQ.isFetching} title={t('home.pocketsFailed')} />
        ) : (
          <ul className="rows stagger">
            {pocketCards.map((g, n) => (
              <li key={g.to} style={{ ...tone(categoryPalette[n % categoryPalette.length]), '--i': n } as React.CSSProperties}>
                <Link to={g.to} className="link-row">
                  <span className="tile-ic sm"><Icon name={g.icon} /></span>
                  <span className="row-main">
                    <strong>{g.title}</strong>
                  </span>
                  <b className="row-amt"><Amt v={g.amount} /></b>
                  <Icon name="chev" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="h-history" className="section-group">
        <div className="sec-head">
          <h2 id="h-history">{t('home.recent')}</h2>
        </div>
        <RecentTransactions />
      </section>
    </>
  )
}
