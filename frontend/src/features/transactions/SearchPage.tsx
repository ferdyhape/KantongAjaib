import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { fetchBills, fetchNeeds, fetchTransactionsPage } from '@/api/api'
import Icon from '@/components/Icon'
import { rp } from '@/lib/money'
import { TxnList } from './TxnList'
import { EmptyState, PageTitle, TextField } from '@/components/ui'

const has = (text: string, q: string) => text.toLowerCase().includes(q.toLowerCase())

export default function SearchPage() {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [q, setQ] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 300)
    return () => clearTimeout(timer)
  }, [text])

  const needsQ = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const billsQ = useQuery({ queryKey: ['bills'], queryFn: fetchBills })
  const txnQ = useQuery({
    queryKey: ['transactions', 'page', 1, { q }],
    queryFn: () => fetchTransactionsPage(1, { q }),
    enabled: q !== '',
  })

  const needs = q ? (needsQ.data ?? []).filter((n) => !n.archived && has(n.name, q)) : []
  const bills = q ? (billsQ.data?.bills ?? []).filter((b) => has(b.name, q)) : []
  const txns = q && Array.isArray(txnQ.data?.data) ? txnQ.data.data : []
  const empty = q !== '' && !txnQ.isPending && needs.length + bills.length + txns.length === 0

  return (
    <>
      <PageTitle title={t('search.title')} hint={t('search.hint')} />
      <TextField label={t('search.label')} type="search" autoFocus value={text} onChange={(e) => setText(e.target.value)} />
      {empty && <EmptyState icon="clock" title={t('search.noMatch')} hint={t('search.noMatchHint')} />}
      {needs.length > 0 && (
        <section aria-labelledby="h-search-needs" className="section-group">
          <div className="sec-head"><h2 id="h-search-needs">{t('nav.needs')}</h2></div>
          <div className="rows">
            {needs.map((n) => (
              <Link key={n.id} to={`/needs/${n.id}`} className="link-row">
                <span className="tile-ic sm"><Icon name="coin" /></span>
                <span className="row-main"><strong>{n.name}</strong><small>{t('search.perToken', { amount: rp(Number(n.token_value)) })}</small></span>
                <Icon name="chev" />
              </Link>
            ))}
          </div>
        </section>
      )}
      {bills.length > 0 && (
        <section aria-labelledby="h-search-bills" className="section-group">
          <div className="sec-head"><h2 id="h-search-bills">{t('search.billsThisMonth')}</h2></div>
          <div className="rows">
            {bills.map((b) => (
              <Link key={b.need_id} to={b.paid ? '/bills' : `/bills?pay=${b.need_id}`} className="link-row">
                <span className="tile-ic sm"><Icon name="calendar" /></span>
                <span className="row-main"><strong>{b.name}</strong><small>{b.paid ? t('search.paid') : t('search.unpaidTap')}</small></span>
                <Icon name="chev" />
              </Link>
            ))}
          </div>
        </section>
      )}
      {txns.length > 0 && (
        <section aria-labelledby="h-search-history" className="section-group">
          <div className="sec-head">
            <h2 id="h-search-history">{t('search.transactions')}</h2>
            <Link to={`/history?q=${encodeURIComponent(q)}`}>{t('common.seeAll')}</Link>
          </div>
          <TxnList key={q} items={txns} />
        </section>
      )}
    </>
  )
}
