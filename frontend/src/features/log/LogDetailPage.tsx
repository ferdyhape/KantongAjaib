import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { ApiError, fetchLogEntry } from '@/api/api'
import { reasonDetailText, reasonText } from '@/i18n/apiText'
import Icon from '@/components/Icon'
import { eventName } from './LogList'
import { clock, dayLabel } from '@/lib/format'
import { rp } from '@/lib/money'
import { TransactionDetailSkeleton } from '@/components/Skeletons'
import { EmptyState, ErrorState } from '@/components/ui'

const flagKey: Record<string, string> = {
  backdated: 'backdated', susulan: 'backdated', otomatis: 'auto', loan: 'loan', pinjaman: 'loan',
  covered: 'covered', talangan: 'covered', bill_reminder: 'billReminder', reminder_tagihan: 'billReminder',
}

/** Details of one log entry: all information that does not fit in the list. */
export default function LogDetailPage() {
  const { t } = useTranslation()
  const id = Number(useParams().id)
  const log = useQuery({ queryKey: ['pockets', 'log', 'one', id], queryFn: () => fetchLogEntry(id) })

  if (log.isError) {
    const missing = log.error instanceof ApiError && log.error.status === 404
    return missing ? (
      <EmptyState icon="clock" title={t('log.detail.notFoundTitle')} hint={t('log.detail.notFoundHint')}>
        <Link to="/log" className="btn soft">{t('log.detail.backToLog')}<Icon name="chev" /></Link>
      </EmptyState>
    ) : (
      <ErrorState onRetry={() => log.refetch()} retrying={log.isFetching} />
    )
  }
  if (!log.data) return <TransactionDetailSkeleton />
  const l = log.data
  const flagList = Object.entries(l.flags ?? {}).filter(([, v]) => v && v !== false).map(([k]) => flagKey[k]).filter(Boolean)
  const route = l.from_name && l.to_name ? `${l.from_name} → ${l.to_name}` :   l.to_name ? t('log.to', { name: l.to_name }) : l.from_name ? t('log.from', { name: l.from_name }) : null

  return (
    <>
        <section className="balance" aria-label={t('log.detail.summary')}>
        <div>
            <p className="lbl">{eventName(t, l.event)}</p>
          <h1 className="amt">{rp(l.amount)}</h1>
          {route && <p className="hint">{route}</p>}
        </div>
      </section>
      <section aria-labelledby="h-details" className="section-group">
        <div className="sec-head"><h2 id="h-details">{t('log.detail.details')}</h2></div>
        <dl className="detail">
                  <dt>{t('log.detail.date')}</dt><dd>{dayLabel(l.occurred_at, { weekday: true, year: true })}</dd>
                  <dt>{t('log.detail.time')}</dt><dd>{clock(l.occurred_at, { seconds: true })}</dd>
                  <dt>{t('log.detail.period')}</dt><dd>{l.period}</dd>
                  {l.from_name && (<><dt>{t('log.detail.fromLabel')}</dt><dd><Link to={`/log?pocket_id=${l.from_pocket_id}`}>{l.from_name}</Link></dd></>)}
                  {l.to_name && (<><dt>{t('log.detail.toLabel')}</dt><dd><Link to={`/log?pocket_id=${l.to_pocket_id}`}>{l.to_name}</Link></dd></>)}
                  {l.reason && (<><dt>{t('log.detail.reason')}</dt><dd>{reasonText(l)}</dd></>)}
                  {reasonDetailText(l) && (<><dt>{t('log.detail.note')}</dt><dd>{reasonDetailText(l)}</dd></>)}
                  {l.reference && (<><dt>{t('log.detail.reference')}</dt><dd>{l.reference}</dd></>)}
                  {flagList.length > 0 && (<><dt>{t('log.detail.flags')}</dt><dd>{flagList.map((k) => t(`log.flags.${k}`)).join(', ')}</dd></>)}
                  {l.reverses_id && (<><dt>{t('log.detail.reverses')}</dt><dd><Link to={`/log/${l.reverses_id}`}>{t('log.detail.seeOriginal')}</Link></dd></>)}
        </dl>
      </section>
      {(l.transaction_id || l.need_id) && (
        <div className="detail-actions">
                  {l.transaction_id && <Link to={`/history/${l.transaction_id}`} className="btn wide soft">{t('log.detail.seeTransaction')}<Icon name="chev" /></Link>}
                  {l.need_id && <Link to={`/needs/${l.need_id}`} className="btn wide soft">{t('log.detail.seeNeed')}<Icon name="chev" /></Link>}
        </div>
      )}
    </>
  )
}
