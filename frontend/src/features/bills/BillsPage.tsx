import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ApiError, fetchBills, setBillDue, type Bill } from '@/api/api'
import RecordSheet from '@/features/transactions/RecordSheet'
import Icon from '@/components/Icon'
import { Amt, Chip, DateField, EmptyState, ErrorState, PageTitle, Sheet } from '@/components/ui'
import { rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'
import { BillsSkeleton } from '@/components/Skeletons'


const dayLabel = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })
const periodLabel = (key: string) => {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
}

function dueNote(b: Bill): ReactNode {
  if (b.paid) return `Dibayar ${b.paid_on ? dayLabel(b.paid_on) : ''}${b.paid_amount ? ` · ${rp(b.paid_amount)}` : ''}`
  const when = b.days_left < 0 ? `Lewat ${-b.days_left} hari` : b.days_left === 0 ? 'Jatuh tempo hari ini' : `Jatuh tempo ${dayLabel(b.due_on)}`
  return b.estimate ? <>{when} · perkiraan <Amt v={b.estimate} /></> : when
}

function DueForm({ bill, onDone }: { bill: Bill; onDone: () => void }) {
  const qc = useQueryClient()
  const [date, setDate] = useState(bill.due_on)
  const save = useMutation({
    meta: { success: 'Jatuh tempo disimpan' },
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
      <DateField label="Jatuh tempo bulan ini" min={`${bill.due_on.slice(0, 7)}-01`} max={`${bill.due_on.slice(0, 7)}-31`} value={date} onChange={setDate} error={errors.due_on?.[0]} hint="Hanya berlaku untuk periode ini." />
      {save.error && !Object.keys(errors).length && <p className="error" role="alert">{save.error.message}</p>}
      <button className="btn wide" type="submit" aria-busy={save.isPending} disabled={save.isPending}>Simpan</button>
      {bill.overridden && (
        <button className="btn wide soft" type="button" aria-busy={save.isPending} disabled={save.isPending} onClick={() => save.mutate(null)}>
          Kembalikan ke tanggal {bill.due_day}
        </button>
      )}
    </form>
  )
}

export default function BillsPage() {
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
        <PageTitle title="Tagihan" hint="Tagihan rutin dan jatuh tempo" />
        {query.isError ? <ErrorState onRetry={() => query.refetch()} retrying={query.isFetching} /> : <BillsSkeleton />}
      </>
    )
  }

  const open = data.bills.filter((b) => !b.paid).length

  return (
    <>
      <PageTitle title="Tagihan" hint="Tagihan rutin dan jatuh tempo" />
      <section className="balance" aria-label="Ringkasan tagihan">
        <div>
          <p className="lbl">Dana tagihan {periodLabel(data.period)}</p>
          <p className="amt">{rp(data.fund)}</p>
        </div>
        <p className="lbl">{open} dari {data.bills.length} belum dibayar</p>
      </section>

      <section aria-labelledby="h-bills" className="section-group">
        <div className="sec-head"><h2 id="h-bills">Biaya tetap</h2></div>
        {data.bills.length === 0 ? (
          <EmptyState icon="calendar" title="Belum ada biaya tetap" hint="Tambahkan kebutuhan berjenis Tetap agar tagihannya muncul di sini.">
            <Link to="/needs" className="btn soft">Kelola kebutuhan<Icon name="chev" /></Link>
          </EmptyState>
        ) : (
          <ul className="rows">
            {[...data.bills].sort((a, b) => Number(a.paid) - Number(b.paid) || a.days_left - b.days_left).map((b, n) => (
              <li key={b.need_id} className="row" style={tone(categoryPalette[n % categoryPalette.length])}>
                <span className="tile-ic"><Icon name="calendar" /></span>
                <Link to={`/needs/${b.need_id}`} className="row-main row-link">
                  <span className="row-title">
                    <strong>{b.name}</strong>
                    {(b.paid || b.days_left < 0) && <Chip tone={b.paid ? 'accent' : 'bad'}>{b.paid ? 'Dibayar' : 'Terlambat'}</Chip>}
                  </span>
                  <small>{dueNote(b)}</small>
                </Link>
                <span className="row-acts">
                  {!b.paid && <button type="button" className="btn small" onClick={() => setPaying(b)}>Bayar</button>}
                  {!b.paid && (
                    <button type="button" className="round small" onClick={() => setEditing(b)} aria-label={`Ubah jatuh tempo ${b.name}`} title="Ubah jatuh tempo">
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
        <Sheet title={`Jatuh tempo ${editing.name}`} onClose={() => setEditing(null)}>
          <DueForm bill={editing} onDone={() => setEditing(null)} />
        </Sheet>
      )}
    </>
  )
}
