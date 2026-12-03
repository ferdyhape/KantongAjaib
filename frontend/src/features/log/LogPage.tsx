import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { fetchLogPage, fetchPockets } from '@/api/api'
import { normalizeKind } from '@/features/pockets/pocketGroups'
import LogList, { EVENT_KEYS } from './LogList'
import { PocketListSkeleton } from '@/components/Skeletons'
import { EmptyState, ErrorState, FilterSheet, MonthStepper, PageTitle, SelectField } from '@/components/ui'


/** Movement log: all movements between pockets, chronological, with pocket, type, and month filters. Filters are kept in the URL. */
export default function LogPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const [page, setPage] = useState(1)
  const pocketId = Number(params.get('pocket_id')) || undefined
  const kind = normalizeKind(params.get('kind') ?? '')
  const event = params.get('event') ?? ''
  const period = params.get('period') ?? ''

  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['pockets', 'log', 'page', page, pocketId, kind, event, period],
    queryFn: () => fetchLogPage(page, { pocket_id: pocketId, kind: kind || undefined, event: event || undefined, period: period || undefined }),
    placeholderData: (prev) => prev,
  })
  const items = Array.isArray(data?.data) ? data.data : []
  const last = data?.last_page ?? 1

  const set = (k: string, v: string) => {
    setParams((prev) => {
      const n = new URLSearchParams(prev)
      if (v) n.set(k, v)
      else n.delete(k)
      if (k === 'pocket_id') n.delete('kind')
      return n
    }, { replace: true })
    setPage(1)
  }
  const active = pocketId !== undefined || kind !== '' || event !== '' || period !== ''
  const reset = () => { setParams({}, { replace: true }); setPage(1) }
  const go = (p: number) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <>
      <PageTitle title={t('nav.log')} hint={t('log.hint')} />
      <section className="filters log-filters" aria-label={t('log.filterLabel')}>
        <FilterSheet count={[pocketId !== undefined || kind !== '', event !== '', period !== ''].filter(Boolean).length} onReset={reset}>
        <SelectField label={t('nav.pocket')} value={kind ? '' : pocketId ?? ''} onChange={(e) => set('pocket_id', e.target.value)}>
          <option value="">{t('log.allPockets')}</option>
          {(pockets.data ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </SelectField>
        <SelectField label={t('log.kindLabel')} value={event} onChange={(e) => set('event', e.target.value)}>
          <option value="">{t('log.allKinds')}</option>
          {EVENT_KEYS.map((k) => <option key={k} value={k}>{t(`log.events.${k}`)}</option>)}
        </SelectField>
        <MonthStepper label={t('log.monthLabel')} allLabel={t('log.allMonths')} value={period} onChange={(v) => set('period', v)} />
        </FilterSheet>
      </section>
      {active && (
        <div className="active-filters">
          <button type="button" className="chip-btn reset" onClick={reset}>{t('ui.filter.clearAll')}</button>
        </div>
      )}
      <section aria-label={t('log.listLabel')} className="section-group" data-busy={isFetching ? '' : undefined}>
        {isPending ? (
          <PocketListSkeleton />
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} retrying={isFetching} />
        ) : items.length === 0 ? (
          active ? (
            <EmptyState icon="clock" title={t('log.noMatchTitle')} hint={t('log.noMatchHint')}>
              <button type="button" className="btn soft" onClick={reset}>{t('log.resetFilter')}</button>
            </EmptyState>
          ) : (
            <EmptyState icon="clock" title={t('log.noneTitle')} hint={t('log.noneHint')} />
          )
        ) : (
          <LogList key={`${page}-${pocketId}-${kind}-${event}-${period}`} items={items} />
        )}
      </section>
      {last > 1 && (
        <nav className="pager" aria-label={t('log.pagerLabel')}>
          <button type="button" className="btn small soft" disabled={page <= 1} onClick={() => go(page - 1)}>{t('common.previous')}</button>
          <span className="hint">{page} / {last}</span>
          <button type="button" className="btn small soft" disabled={page >= last} onClick={() => go(page + 1)}>{t('common.next')}</button>
        </nav>
      )}
    </>
  )
}
