import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useParams } from 'react-router-dom'
import { FreqNote, freqStatus } from '@/features/needs/FreqInfo'
import { fetchNeeds, fetchPockets, type Pocket } from '@/api/api'
import Icon from '@/components/Icon'
import { PocketLogSection } from '@/features/log/LogList'
import { PocketListSkeleton } from '@/components/Skeletons'
import { groups, normalizeKind } from './pocketGroups'
import { rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'
import { EmptyState, ErrorState, PageTitle, TextField } from '@/components/ui'

const PAGE = 20

type Kind = keyof typeof groups

export default function PocketPage() {
  const { t } = useTranslation()
  const { kind: rawKind = '' } = useParams()
  const kind = normalizeKind(rawKind)
  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds, enabled: kind === 'token' })
  const [search, setSearch] = useState('')
  const [shown, setShown] = useState(PAGE)

  if (!(kind in groups)) return <Navigate to="/" replace />
  const group = groups[kind as Kind]
  const groupTitle = t(`pockets.groups.${kind as Kind}.title`)
  const direct = new Set((needs.data ?? []).filter((n) => n.pay_method === 'direct').map((n) => n.name))
  const needBy = new Map((needs.data ?? []).map((n) => [n.name, n]))
  const needId = new Map((needs.data ?? []).map((n) => [n.name, n.id]))
  const list = (pockets.data ?? []).filter((p) => p.kind === kind && !p.archived && !direct.has(p.name))
  const total = list.reduce((s, p) => s + Number(p.balance), 0)
  const q = search.trim().toLowerCase()
  const filtered = q ? list.filter((p) => p.name.toLowerCase().includes(q)) : list
  const visible = filtered.slice(0, shown)
  const loading = pockets.isPending || (kind === 'token' && needs.isPending)

  const row = (p: Pocket, i: number) => (
    <li key={p.id} className="row" style={tone(categoryPalette[i % categoryPalette.length])}>
      <span className="tile-ic"><Icon name={group.icon} /></span>
      <Link to={needId.get(p.name) ? `/needs/${needId.get(p.name)}` : `/history?q=${encodeURIComponent(p.name)}`} className="row-main row-link">
        <strong className="row-title">{p.name}</strong>
        {needBy.get(p.name) && freqStatus(t, needBy.get(p.name)!)?.done && <small className="row-meta"><FreqNote need={needBy.get(p.name)!} /></small>}
      </Link>
      <b className="row-amt">{rp(Number(p.balance))}</b>
    </li>
  )

  return (
    <>
      <PageTitle title={groupTitle} hint={t('pockets.hint')} />
      <section className="balance" aria-label={groupTitle}>
        <div>
          <p className="lbl">{groupTitle}</p>
          {loading ? <span className="skeleton skel-amt" aria-label={t('home.loadingBalance')} /> : <p className="amt">{pockets.isError ? '—' : rp(total)}</p>}
          <p className="hint">{t(`pockets.groups.${kind as Kind}.note`)}</p>
        </div>
        <div className="acts">
          {kind === 'token' && <Link to="/allotment" className="act"><i><Icon name="wallet" /></i>{t('nav.allotment')}</Link>}
          {kind === 'token' && <Link to="/needs" className="act"><i><Icon name="gear" /></i>{t('needs.detail.manage')}</Link>}
          {(kind === 'main' || kind === 'leftover') && <Link to={`/savings?transfer=${(pockets.data ?? []).find((p) => p.kind === kind)?.id ?? ''}`} className="act"><i><Icon name="swap" /></i>{t('home.move')}</Link>}
          {kind === 'leftover' && <Link to="/savings?withdraw=1" className="act"><i><Icon name="coin" /></i>{t('pockets.withdraw')}</Link>}
          {kind === 'token' && <Link to="/log" className="act"><i><Icon name="clock" /></i>{t('pockets.log')}</Link>}
        </div>
      </section>

      {(kind === 'main' || kind === 'leftover') && !pockets.isError && (
        <PocketLogSection pocketId={(pockets.data ?? []).find((p) => p.kind === kind)?.id} title={t('pockets.lastMutations')} />
      )}

      {kind === 'shortfall' && !pockets.isError && <PocketLogSection kind="shortfall" />}

      {kind === 'token' && list.length > 6 && (
        <TextField label={t('pockets.searchNeeds')} type="search" value={search} onChange={(e) => { setSearch(e.target.value); setShown(PAGE) }} />
      )}

      {kind === 'token' && (
        <section aria-labelledby="h-list" className="section-group">
          <div className="sec-head"><h2 id="h-list">{loading ? t('nav.needs') : t('home.needsCount', { count: list.length })}</h2></div>
          {loading ? (
            <PocketListSkeleton />
          ) : pockets.isError ? (
            <ErrorState onRetry={() => pockets.refetch()} retrying={pockets.isFetching} />
          ) : filtered.length === 0 ? (
            <EmptyState compact icon={group.icon} title={q ? t('pockets.noMatch') : t('pockets.noTokenNeeds')} hint={q ? t('pockets.tryOther') : undefined}>
              {q ? (
                <button type="button" className="btn soft" onClick={() => setSearch('')}>{t('pockets.clearSearch')}</button>
              ) : (
                <Link to="/needs" className="btn soft">{t('bills.manageNeeds')}<Icon name="chev" /></Link>
              )}
            </EmptyState>
          ) : (
            <ul className="rows stagger">{visible.map(row)}</ul>
          )}
          {filtered.length > visible.length && (
            <button type="button" className="btn wide soft" onClick={() => setShown(shown + PAGE)}>
              {t('pockets.showMore', { count: filtered.length - visible.length })}
            </button>
          )}
        </section>
      )}
    </>
  )
}
