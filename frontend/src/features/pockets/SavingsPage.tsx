import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, useEffect, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ApiError,
  createSaving,
  repayLoan,
  fetchCategories,
  fetchLoans,
  fetchPockets,
  fetchTxnNotes,
  setPocketArchived,
  transfer,
  updateSaving,
  withdrawLeftover,
  type Loans,
  type Pocket,
} from '@/api/api'
import { useReminderGate } from '@/features/home/ReminderGate'
import Icon from '@/components/Icon'
import { Chip, EmptyState, ErrorState, NoteChips, PageTitle, SelectField, Sheet, Switch, TextField } from '@/components/ui'
import { rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'
import { SavingsSkeleton } from '@/components/Skeletons'


/** Tujuan Pindah yang diperbolehkan dari tiap jenis kantong (modul 06); server tetap memeriksa ulang. */
function destinations(from: Pocket | undefined, pockets: Pocket[]) {
  if (!from) return []
  const usable = pockets.filter((p) => !p.archived && p.id !== from.id)
  if (from.kind === 'main') return usable.filter((p) => p.kind === 'savings')
  if (from.kind === 'savings') return usable.filter((p) => p.kind === 'savings')
  if (from.kind === 'leftover') return usable.filter((p) => p.kind === 'main' || p.kind === 'savings')
  return []
}

function useRefresh(onDone: () => void) {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: ['pockets'] })
    onDone()
  }
}

function fieldErrors(error: unknown) {
  return error instanceof ApiError ? error.errors : {}
}

export function TransferForm({ pockets, from: initialFrom, onDone }: { pockets: Pocket[]; from?: number; onDone: () => void }) {
  const sources = pockets.filter((p) => !p.archived && ['main', 'leftover', 'savings'].includes(p.kind))
  const [fromId, setFromId] = useState(String(initialFrom ?? sources[0]?.id ?? ''))
  const [toPref, setToPref] = useState('')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')

  const notes = useQuery({ queryKey: ['txn-notes'], queryFn: fetchTxnNotes })
  const from = sources.find((p) => String(p.id) === fromId)
  const targets = destinations(from, pockets)
  const toId = targets.some((p) => String(p.id) === toPref) ? toPref : String(targets[0]?.id ?? '')
  const toPocket = sources.find((p) => String(p.id) === toId)
  const canSwap = !!from && !!toPocket && destinations(toPocket, pockets).some((p) => p.id === from.id)

  const move = useReminderGate((v: Parameters<typeof transfer>[0], confirm) => transfer({ ...v, confirm_bill_reminder: confirm }), useRefresh(onDone), 'Saldo dipindahkan')
  const errors = fieldErrors(move.error)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    move.mutate({ from_pocket_id: Number(fromId), to_pocket_id: Number(toId), amount, note: note || undefined })
  }

  return (
    <form className="sheet-form" onSubmit={submit}>
      <SelectField label="Dari" value={fromId} onChange={(e) => setFromId(e.target.value)} hint={from ? `Saldo ${rp(from.balance)}` : undefined}>
        {sources.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </SelectField>
      <SelectField label="Ke" value={toId} onChange={(e) => setToPref(e.target.value)} required error={errors.to_pocket_id?.[0]}>
        {targets.length === 0 && <option value="">Belum ada tujuan</option>}
        {targets.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </SelectField>
      {canSwap && (
        <div className="quick-amt"><button type="button" className="chip-btn" onClick={() => { setFromId(toId); setToPref(fromId) }}><Icon name="swap" /> Tukar arah</button></div>
      )}
      <TextField label="Jumlah" prefix="Rp" inputMode="decimal" fill={from && Number(from.balance) > 0 ? { label: 'Semua saldo', value: Number(from.balance) } : undefined} value={amount} onChange={(e) => setAmount(e.target.value)} required error={errors.amount?.[0]} />
      <TextField label="Catatan (opsional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} enterKeyHint="done" />
      <NoteChips notes={notes.data ?? []} current={note} onPick={setNote} />
      {move.error && !Object.keys(errors).length && <p className="error" role="alert">{move.error.message}</p>}
      <button className="btn wide" type="submit" aria-busy={move.isPending} disabled={move.isPending || !toId}>Pindahkan</button>
      {move.gate}
    </form>
  )
}

function WithdrawForm({ leftover, onDone }: { leftover: Pocket; onDone: () => void }) {
  const cats = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const [categoryId, setCategoryId] = useState('')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const notes = useQuery({ queryKey: ['txn-notes'], queryFn: fetchTxnNotes })
  const take = useMutation({
    meta: { success: 'Sisa ditarik' },
    mutationFn: (v: { category_id: number; amount: string; note?: string }) => withdrawLeftover(leftover.id, v),
    onSuccess: useRefresh(onDone),
  })

  // Other (kind kosong) dipakai untuk tujuan di luar kategori Keluar; teksnya wajib.
  const usable = (cats.data ?? []).filter((c) => !c.archived && (c.kind === 'expense' || c.kind === null))
  const chosen = usable.find((c) => String(c.id) === categoryId)
  const errors = fieldErrors(take.error)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    take.mutate({ category_id: Number(categoryId), amount, note: note || undefined })
  }

  return (
    <form className="sheet-form" onSubmit={submit}>
      <SelectField label="Untuk" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required error={errors.category_id?.[0]} hint={`Saldo ${rp(leftover.balance)}`}>
        <option value="">Pilih kategori</option>
        {usable.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </SelectField>
      <TextField label="Jumlah" prefix="Rp" inputMode="decimal" maxAmount={Math.max(0, Number(leftover.balance))} fill={Number(leftover.balance) > 0 ? { label: 'Semua saldo', value: Number(leftover.balance) } : undefined} value={amount} onChange={(e) => setAmount(e.target.value)} required error={errors.amount?.[0]} />
      <TextField
        label={chosen?.kind === null ? 'Tujuan penarikan' : 'Catatan (opsional)'}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        required={chosen?.kind === null}
        maxLength={200}
        error={errors.note?.[0]}
      />
      <NoteChips notes={notes.data ?? []} current={note} onPick={setNote} />
      {take.error && !Object.keys(errors).length && <p className="error" role="alert">{take.error.message}</p>}
      <button className="btn wide" type="submit" aria-busy={take.isPending} disabled={take.isPending}>Tarik</button>
    </form>
  )
}

function RepayForm({ loan, onDone }: { loan: Loans['loans'][number]; onDone: () => void }) {
  const qc = useQueryClient()
  const [amount, setAmount] = useState('')
  const repay = useMutation({
    meta: { success: 'Pinjaman dikembalikan' },
    mutationFn: () => repayLoan({ pocket_id: loan.pocket_id, amount }),
    onSuccess: () => {
      for (const key of ['pockets', 'loans', 'transactions']) qc.invalidateQueries({ queryKey: [key] })
      onDone()
    },
  })
  const errors = fieldErrors(repay.error)

  return (
    <form className="sheet-form" onSubmit={(e) => { e.preventDefault(); repay.mutate() }}>
      <p className="hint">Uang diambil dari Dompet Utama dan dikembalikan ke {loan.name}.</p>
      <TextField label="Jumlah" prefix="Rp" inputMode="decimal" maxAmount={Number(loan.owed)} fill={{ label: 'Lunasi', value: Number(loan.owed) }} value={amount} onChange={(e) => setAmount(e.target.value)} required error={errors.amount?.[0]} hint={`Pinjaman ${rp(loan.owed)}`} />
      {repay.error && !Object.keys(errors).length && <p className="error" role="alert">{repay.error.message}</p>}
      <button className="btn wide" type="submit" aria-busy={repay.isPending} disabled={repay.isPending}>Kembalikan</button>
    </form>
  )
}

export function SavingForm({ saving, onDone }: { saving?: Pocket; onDone: () => void }) {
  const [name, setName] = useState(saving?.name ?? '')
  const [target, setTarget] = useState(saving?.target ? String(Number(saving.target)) : '')
  const [isDefault, setIsDefault] = useState(saving?.is_default_loan ?? false)
  const refresh = useRefresh(onDone)

  const save = useMutation({
    meta: { success: saving ? 'Tabungan diperbarui' : 'Tabungan dibuat' },
    mutationFn: () => {
      const body = { name, target: target || null, is_default_loan: isDefault }
      return saving ? updateSaving(saving.id, body) : createSaving(body)
    },
    onSuccess: refresh,
  })
  const archive = useMutation({
    meta: { success: saving?.archived ? 'Tabungan dipulihkan' : 'Tabungan diarsipkan' },
    mutationFn: () => setPocketArchived(saving!.id, !saving!.archived),
    onSuccess: refresh,
  })
  const errors = { ...fieldErrors(save.error), ...fieldErrors(archive.error) }
  const canArchive = saving && (saving.archived || Number(saving.balance) === 0)

  return (
    <form
      className="sheet-form"
      onSubmit={(e) => {
        e.preventDefault()
        save.mutate()
      }}
    >
      <TextField label="Nama pecahan" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} autoFocus={!saving} autoComplete="off" enterKeyHint="next" error={errors.name?.[0]} />
      <TextField label="Target (opsional)" prefix="Rp" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} error={errors.target?.[0]} />
      <Switch label="Pecahan pinjaman bawaan" hint="Jadi saran awal saat meminjam dari tabungan." checked={isDefault} onChange={setIsDefault} />
      {(save.error || archive.error) && !Object.keys(errors).length && <p className="error" role="alert">{(save.error ?? archive.error)?.message}</p>}
      {errors.archive && <p className="error" role="alert">{errors.archive[0]}</p>}
      <button className="btn wide" type="submit" aria-busy={save.isPending} disabled={save.isPending}>Simpan</button>
      {saving && (
        <button className="btn wide soft" type="button" disabled={!canArchive || archive.isPending} onClick={() => archive.mutate()}>
          {saving.archived ? 'Pulihkan' : 'Arsipkan'}
        </button>
      )}
      {saving && !canArchive && <p className="hint">Arsipkan setelah saldo pecahan nol.</p>}
    </form>
  )
}

type Dialog = { kind: 'transfer'; from?: number } | { kind: 'withdraw' } | { kind: 'repay'; loan: Loans['loans'][number] } | { kind: 'saving'; saving?: Pocket } | null

export default function SavingsPage() {
  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const loans = useQuery({ queryKey: ['loans'], queryFn: fetchLoans })
  const [dialog, setDialog] = useState<Dialog>(null)
  const close = () => setDialog(null)
  const [params, setParams] = useSearchParams()

  // Pintasan dari halaman lain: ?transfer=<id kantong>, ?withdraw=1, ?repay=1 (pinjaman terbesar dulu).
  useEffect(() => {
    if (!pockets.data || !loans.data) return
    const from = Number(params.get('transfer') ?? params.get('pindah'))
    if (from) setDialog({ kind: 'transfer', from })
    else if (params.get('withdraw') ?? params.get('tarik')) setDialog({ kind: 'withdraw' })
    else if (params.get('repay') ?? params.get('kembalikan')) {
      const biggest = [...loans.data.loans].sort((a, b) => Number(b.owed) - Number(a.owed))[0]
      if (biggest) setDialog({ kind: 'repay', loan: biggest })
    }
    if (['transfer', 'withdraw', 'repay', 'pindah', 'tarik', 'kembalikan'].some((k) => params.has(k))) setParams({}, { replace: true })
  }, [pockets.data, loans.data, params, setParams])

  const all = pockets.data ?? []
  const leftover = all.find((p) => p.kind === 'leftover')
  const savings = all.filter((p) => p.kind === 'savings' && !p.archived)
  const archived = all.filter((p) => p.kind === 'savings' && p.archived)
  const total = savings.reduce((s, p) => s + Number(p.balance), 0)

  const row = (p: Pocket, i: number) => {
    const target = p.target ? Number(p.target) : 0
    const pct = target > 0 ? Math.min(100, Math.max(0, (Number(p.balance) / target) * 100)) : 0
    return (
      <li key={p.id} className={p.archived ? 'row archived' : 'row'} style={tone(categoryPalette[i % categoryPalette.length])}>
        <span className="tile-ic"><Icon name="bag" /></span>
        <Link to={`/savings/${p.id}`} className="row-main row-link" aria-label={`Buka ${p.name}`}>
          <strong className="row-title"><span className="row-name">{p.name}</span>{p.is_default_loan && <span className="row-flag" role="img" aria-label="Pinjaman bawaan" title="Pinjaman bawaan"><Icon name="loan" /></span>}</strong>
          {target > 0 && (
            <span className="bar" role="progressbar" aria-label={`Progres ${p.name}`} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
              <i style={{ width: `${pct}%` }} />
            </span>
          )}
        </Link>
        <b className="row-amt">{rp(p.balance)}</b>
        {!p.archived && (
          <button type="button" className="round small" aria-label={`Pindah dari ${p.name}`} title="Pindah" onClick={() => setDialog({ kind: 'transfer', from: p.id })}>
            <Icon name="swap" />
          </button>
        )}
      </li>
    )
  }

  if (pockets.isPending || loans.isPending) return <SavingsSkeleton />
  if (pockets.isError || loans.isError) {
    return <ErrorState onRetry={() => { pockets.refetch(); loans.refetch() }} retrying={pockets.isFetching || loans.isFetching} />
  }
  return (
    <>
      <PageTitle title="Tabungan" hint="Tujuan dan saldo tabunganmu" />
      <section className="balance" aria-label="Total tabungan">
        <div>
          <p className="lbl">Total tabungan</p>
          <p className="amt">{rp(total)}</p>
        </div>
        <div className="acts">
          <button type="button" className="act" onClick={() => setDialog({ kind: 'transfer' })}>
            <i><Icon name="swap" /></i>Pindah
          </button>
          <Link to="/log" className="act"><i><Icon name="clock" /></i>Log</Link>
        </div>
      </section>

      {leftover && (
        <section aria-labelledby="h-leftover" className="section-group">
          <div className="sec-head"><h2 id="h-leftover">Kantong Sisa</h2></div>
          <ul className="rows">
            <li className="row" style={tone('var(--good)')}>
              <span className="tile-ic"><Icon name="coin" /></span>
              <Link to="/pockets/leftover" className="row-main row-link">
                <strong>{leftover.name}</strong>
              </Link>
              <b className="row-amt">{rp(leftover.balance)}</b>
              <button type="button" className="round small" aria-label="Pindah dari Kantong Sisa" title="Pindah" onClick={() => setDialog({ kind: 'transfer', from: leftover.id })}>
                <Icon name="swap" />
              </button>
            </li>
          </ul>
          <button type="button" className="btn wide soft" onClick={() => setDialog({ kind: 'withdraw' })}>Tarik dari Kantong Sisa</button>
        </section>
      )}

      <section aria-labelledby="h-savings" className="section-group">
        <div className="sec-head"><h2 id="h-savings">Pecahan tabungan</h2></div>
        {savings.length === 0 ? (
          <EmptyState icon="bag" title="Belum ada pecahan tabungan" hint="Pisahkan uang untuk tujuan tertentu, mis. dana darurat.">
            <button type="button" className="btn" onClick={() => setDialog({ kind: 'saving' })}>Buat pecahan</button>
          </EmptyState>
        ) : (
          <ul className="rows">{savings.map(row)}</ul>
        )}
      </section>

      {loans.data && loans.data.loans.length > 0 && (
        <section aria-labelledby="h-loans" className="section-group">
          <div className="sec-head"><h2 id="h-loans">Pinjaman dari tabungan</h2></div>
          <ul className="rows">
            {loans.data.loans.map((l) => (
              <li key={l.pocket_id} className="row" style={tone('var(--bad)')}>
                <span className="tile-ic"><Icon name="alert" /></span>
                <span className="row-main">
                  <strong className="row-title">{l.name}</strong>
                </span>
                <b className="row-amt">{rp(l.owed)}</b>
                <button type="button" className="round small" aria-label={`Kembalikan pinjaman ${l.name}`} title="Kembalikan" onClick={() => setDialog({ kind: 'repay', loan: l })}>
                  <Icon name="restore" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {archived.length > 0 && (
        <details className="fold">
          <summary className="group-title">Diarsipkan <Chip>{archived.length}</Chip><Icon name="chev" /></summary>
          <ul className="rows">{archived.map(row)}</ul>
        </details>
      )}

      <div className="float-add">
        <button type="button" className="round add ext" onClick={() => setDialog({ kind: 'saving' })} aria-label="Tambah pecahan" title="Tambah pecahan">
          <Icon name="plus" />Pecahan
        </button>
      </div>

      {dialog?.kind === 'transfer' && (
        <Sheet title="Pindah uang" onClose={close}>
          <TransferForm pockets={all} from={dialog.from} onDone={close} />
        </Sheet>
      )}
      {dialog?.kind === 'withdraw' && leftover && (
        <Sheet title="Tarik dari Kantong Sisa" onClose={close}>
          <WithdrawForm leftover={leftover} onDone={close} />
        </Sheet>
      )}
      {dialog?.kind === 'repay' && (
        <Sheet title="Kembalikan pinjaman" onClose={close}>
          <RepayForm loan={dialog.loan} onDone={close} />
        </Sheet>
      )}
      {dialog?.kind === 'saving' && (
        <Sheet title={dialog.saving ? 'Ubah pecahan' : 'Pecahan baru'} onClose={close}>
          <SavingForm saving={dialog.saving} onDone={close} />
        </Sheet>
      )}
    </>
  )
}
