import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type CSSProperties, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, fetchBills, setBillDue, type Bill } from './api'
import CatatSheet from './CatatSheet'
import Icon from './Icon'
import { Chip, Sheet, TextField } from './ui'

const rp = (v: string | number) => `Rp ${Number(v).toLocaleString('id-ID')}`
const palet = ['#4b4fd8', '#12805c', '#b7791f', '#7a3fd0', '#0f8b9c', '#c23a3a']
const tone = (c: string): CSSProperties =>
  ({ '--tone': c, '--tint': `color-mix(in srgb, ${c} 16%, transparent)` }) as CSSProperties

const dayLabel = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })
const periodLabel = (key: string) => {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
}

function dueNote(b: Bill) {
  if (b.paid) return `Dibayar ${b.paid_on ? dayLabel(b.paid_on) : ''}${b.paid_amount ? ` · ${rp(b.paid_amount)}` : ''}`
  const when = b.days_left < 0 ? `Terlambat ${-b.days_left} hari` : b.days_left === 0 ? 'Jatuh tempo hari ini' : `Jatuh tempo ${dayLabel(b.due_on)}`
  return b.estimate ? `${when} · perkiraan ${rp(b.estimate)}` : when
}

function DueForm({ bill, onDone }: { bill: Bill; onDone: () => void }) {
  const qc = useQueryClient()
  const [date, setDate] = useState(bill.due_on)
  const save = useMutation({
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
      <TextField label="Jatuh tempo bulan ini" type="date" value={date} onChange={(e) => setDate(e.target.value)} required error={errors.due_on?.[0]} hint="Hanya berlaku untuk periode ini." />
      {save.error && !Object.keys(errors).length && <p className="error" role="alert">{save.error.message}</p>}
      <button className="btn wide" type="submit" disabled={save.isPending}>Simpan</button>
      {bill.overridden && (
        <button className="btn wide soft" type="button" disabled={save.isPending} onClick={() => save.mutate(null)}>
          Kembalikan ke tanggal {bill.due_day}
        </button>
      )}
    </form>
  )
}

export default function TagihanPage() {
  const query = useQuery({ queryKey: ['bills'], queryFn: fetchBills })
  const [paying, setPaying] = useState<Bill | null>(null)
  const [editing, setEditing] = useState<Bill | null>(null)

  const data = query.data
  if (!data) {
    return (
      <>
        <h1 className="sr-only">Tagihan</h1>
        <p className="hint">{query.isError ? 'Gagal memuat tagihan.' : 'Memuat...'}</p>
      </>
    )
  }

  const open = data.bills.filter((b) => !b.paid).length

  return (
    <>
      <h1 className="sr-only">Tagihan</h1>
      <section className="balance" aria-label="Ringkasan tagihan">
        <div>
          <p className="lbl">Dana tagihan {periodLabel(data.period)}</p>
          <p className="amt">{rp(data.fund.total)}</p>
        </div>
        <p className="lbl">{open} dari {data.bills.length} belum dibayar</p>
      </section>

      <section aria-labelledby="h-tagihan" className="hari">
        <div className="sec-head"><h2 id="h-tagihan">Biaya tetap</h2></div>
        {data.bills.length === 0 ? (
          <div className="empty">
            <span className="tile-ic big"><Icon name="calendar" /></span>
            <strong>Belum ada biaya tetap</strong>
            <p className="hint">Tambahkan kebutuhan berjenis Tetap di <Link to="/pengaturan/kebutuhan">Kelola kebutuhan</Link>.</p>
          </div>
        ) : (
          <ul className="rows">
            {data.bills.map((b, n) => (
              <li key={b.need_id} className="row" style={tone(palet[n % palet.length])}>
                <span className="tile-ic"><Icon name="calendar" /></span>
                <span className="row-main">
                  <strong>
                    {b.name} <Chip tone={b.paid ? 'accent' : b.days_left < 0 ? 'bad' : 'warn'}>{b.paid ? 'Dibayar' : b.days_left < 0 ? 'Terlambat' : 'Belum'}</Chip>
                  </strong>
                  <small>{dueNote(b)}</small>
                </span>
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

      {paying && <CatatSheet bill={paying} onClose={() => setPaying(null)} />}
      {editing && (
        <Sheet title={`Jatuh tempo ${editing.name}`} onClose={() => setEditing(null)}>
          <DueForm bill={editing} onDone={() => setEditing(null)} />
        </Sheet>
      )}
    </>
  )
}
