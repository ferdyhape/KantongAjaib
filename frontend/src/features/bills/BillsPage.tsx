import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import type { TFunction } from 'i18next'
import { ApiError, fetchBills, setBillDue, type Bill } from '@/api/api'
import RecordSheet from '@/features/transactions/RecordSheet'
import Icon from '@/components/Icon'
import { Amt, Chip, DateField, EmptyState, ErrorState, PageTitle, Sheet } from '@/components/ui'
import { dayLabel, monthYear } from '@/lib/format'
import { rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'
import { BillsSkeleton } from '@/components/Skeletons'


function dueNote(t: TFunction, b: Bill): ReactNode {
  if (b.paid) return t('bills.paidNote', { date: b.paid_on ? dayLabel(b.paid_on) : '', amount: b.paid_amount ? ` · ${rp(b.paid_amount)}` : '' })
  const when = b.days_left < 0 ? t('bills.overdueDays', { count: -b.days_left }) : b.days_left === 0 ? t('bills.dueToday') : t('bills.dueOn', { date: dayLabel(b.due_on) })
  return b.estimate ? <>{t('bills.estimateJoin', { when })} <Amt v={b.estimate} /></> : when
}

function DueForm({ bill, onDone }: { bill: Bill; onDone: () => void }) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [date, setDate] = useState(bill.due_on)
  const save = useMutation({
    meta: { success: t('bills.dueSaved') },
    mutationFn: (due: string | null) => setBillDue(bill.need_id, due),
    onSuccess: (data) => {
      qc.setQueryData(['bills'], data)
      onDone()
    },
  })
  const errors = save.error instanceof ApiError ? save.error.errors : {}

  return (
    <form
      className="sheet-form"
      onSubmit={(e: FormEvent) => {
        e.preventDefault()
        save.mutate(date)
      }}
    >
      <DateField label={t('bills.dueThisMonth')} min={`${bill.due_on.slice(0, 7)}-01`} max={`${bill.due_on.slice(0, 7)}-31`} value={date} onChange={setDate} error={errors.due_on?.[0]} hint={t('bills.dueHint')} />
      {save.error && !Object.keys(errors).length && <p className="error" role="alert">{save.error.message}</p>}
      <button className="btn wide" type="submit" aria-busy={save.isPending} disabled={save.isPending}>{t('common.save')}</button>
      {bill.overridden && (
        <button className="btn wide soft" type="button" aria-busy={save.isPending} disabled={save.isPending} onClick={() => save.mutate(null)}>
          {t('bills.restoreDay', { day: bill.due_day })}
        </button>
      )}
    </form>
  )
}

export default function BillsPage() {
  const { t } = useTranslation()
  const query = useQuery({ queryKey: ['bills'], queryFn: fetchBills })
  const [paying, setPaying] = useState<Bill | null>(null)
  const [editing, setEditing] = useState<Bill | null>(null)
  const [params, setParams] = useSearchParams()
  const payId = Number(params.get('pay') ?? params.get('bayar')) || null

  // Tautan dari banner, notifikasi, atau detail kebutuhan membuka sheet Bayar tagihan itu langsung.
  useEffect(() => {
    if (!payId || !query.data) return
    const target = query.data.bills.find((b) => b.need_id === payId && !b.paid)
    if (target) setPaying(target)
    setParams({}, { replace: true })
  }, [payId, query.data, setParams])

  const data = query.data
  if (!data) {
    return (
      <>
        <PageTitle title={t('nav.bills')} hint={t('bills.hint')} />
        {query.isError ? <ErrorState onRetry={() => query.refetch()} retrying={query.isFetching} /> : <BillsSkeleton />}
      </>
    )
  }

  const open = data.bills.filter((b) => !b.paid).length

  return (
    <>
      <PageTitle title={t('nav.bills')} hint={t('bills.hint')} />
      <section className="balance" aria-label={t('bills.summary')}>
        <div>
          <p className="lbl">{t('bills.fund', { period: monthYear(data.period) })}</p>
          <p className="amt">{rp(data.fund)}</p>
        </div>
        <p className="lbl">{t('bills.unpaid', { open, total: data.bills.length })}</p>
      </section>

      <section aria-labelledby="h-bills" className="section-group">
        <div className="sec-head"><h2 id="h-bills">{t('bills.fixed')}</h2></div>
        {data.bills.length === 0 ? (
          <EmptyState icon="calendar" title={t('bills.emptyTitle')} hint={t('bills.emptyHint')}>
            <Link to="/needs" className="btn soft">{t('bills.manageNeeds')}<Icon name="chev" /></Link>
          </EmptyState>
        ) : (
          <ul className="rows">
            {[...data.bills].sort((a, b) => Number(a.paid) - Number(b.paid) || a.days_left - b.days_left).map((b, n) => (
              <li key={b.need_id} className="row" style={tone(categoryPalette[n % categoryPalette.length])}>
                <span className="tile-ic"><Icon name="calendar" /></span>
                <Link to={`/needs/${b.need_id}`} className="row-main row-link">
                  <span className="row-title">
                    <strong>{b.name}</strong>
                    {(b.paid || b.days_left < 0) && <Chip tone={b.paid ? 'accent' : 'bad'}>{b.paid ? t('bills.paid') : t('bills.late')}</Chip>}
                  </span>
                                      <small>{dueNote(t, b)}</small>
                </Link>
                <span className="row-acts">
                                      {!b.paid && <button type="button" className="btn small" onClick={() => setPaying(b)}>{t('bills.pay')}</button>}
                  {!b.paid && (
                                        <button type="button" className="round small" onClick={() => setEditing(b)} aria-label={t('bills.editDueFor', { name: b.name })} title={t('bills.editDue')}>
                      <Icon name="calendar" />
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {paying && <RecordSheet bill={paying} onClose={() => setPaying(null)} />}
      {editing && (
        <Sheet title={t('bills.dueTitle', { name: editing.name })} onClose={() => setEditing(null)}>
          <DueForm bill={editing} onDone={() => setEditing(null)} />
        </Sheet>
      )}
    </>
  )
}
