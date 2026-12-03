import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import {
  ApiError,
  createTransaction,
  reverseTransaction,
  fetchAllotment,
  fetchCategories,
  fetchNeeds,
  fetchPockets,
  fetchTxnHints,
  fetchTxnNotes,
  previewTransaction,
  updateAllotmentItem,
  type Bill,
  type NewTxn,
  type Txn,
  type TxnPreview,
} from '@/api/api'
import { useReminderGate } from '@/features/home/ReminderGate'
import { TransferForm } from '@/features/pockets/SavingsPage'
import { freqStatus } from '@/features/needs/FreqInfo'
import { DateField, NoteChips, Segmented, SelectField, Sheet, Stepper, TextField } from '@/components/ui'
import { rp } from '@/lib/money'
import { useToast } from '@/components/Toast'
import { recentNeed, TXN_KEYS } from '@/features/home/QuickToken'

// Kunci respons /transactions/hints tetap memakai istilah lama.
const HINT_KEY = { expense: 'expense', income: 'income' } as const

type Kind = 'token' | 'income' | 'expense' | 'transfer'
export type RecordPreset = { needId?: number; kind?: Kind; tokens?: number; categoryId?: number; amount?: string; note?: string }

const today = () => new Date().toLocaleDateString('sv-SE')

function fieldErrors(error: unknown) {
  return error instanceof ApiError ? error.errors : {}
}

/** Langkah kedua: kekurangan harus ditutup dari kantong lain, jumlahnya pas (modul 05). */
function CloseShortfall({
  preview,
  busy,
  error,
  onBack,
  onSave,
  onReduced,
}: {
  preview: TxnPreview
  busy: boolean
  error?: string
  onBack: () => void
  onSave: (sources: { pocket_id: number; amount: string }[]) => void
  onReduced: () => void
}) {
  const qc = useQueryClient()
  const allotment = useQuery({ queryKey: ['allotment'], queryFn: fetchAllotment })
  const reduce = useMutation({
    meta: { success: 'Token dikurangi' },
    mutationFn: (v: { allotment: number; item: number; tokens: number }) => updateAllotmentItem(v.allotment, v.item, { tokens: v.tokens }),
    onSuccess: (state) => {
      qc.setQueryData(['allotment'], state)
      qc.invalidateQueries({ queryKey: ['pockets'] })
      onReduced()
    },
  })
  const shortfall = Number(preview.shortfall)
  const [amounts, setAmounts] = useState<Record<number, string>>(() =>
    Object.fromEntries(preview.plan.map((r) => [r.pocket_id, String(Number(r.amount))])),
  )

  const rows = preview.options.filter((o) => o.kind !== 'savings' ? Number(o.available) > 0 : true)
  const sum = rows.reduce((s, r) => s + (Number(amounts[r.pocket_id]) || 0), 0)
  const borrowed = rows
    .filter((r) => r.kind === 'savings')
    .reduce((s, r) => s + Math.max(0, (Number(amounts[r.pocket_id]) || 0) - Math.max(0, Number(r.available))), 0)
  const exact = Math.abs(sum - shortfall) < 0.005

  return (
    <form
      className="sheet-form"
      onSubmit={(e) => {
        e.preventDefault()
        onSave(
          rows
            .filter((r) => Number(amounts[r.pocket_id]) > 0)
            .map((r) => ({ pocket_id: r.pocket_id, amount: String(Number(amounts[r.pocket_id])) })),
        )
      }}
    >
      <p className="shortfall-head">
        Kurang <b>{rp(shortfall)}</b>
        <small>Bayar {rp(preview.paid)}, jatah hanya {rp(preview.value)}. Tutup dari kantong lain.</small>
      </p>
      {rows.map((r) => (
        <TextField
          key={r.pocket_id}
          label={r.name}
          prefix="Rp"
          maxAmount={r.kind === 'savings' ? undefined : Math.max(0, Number(r.available))}
          fill={Number(r.available) > 0 ? { label: 'Semua saldo', value: Number(r.available) } : undefined}
          value={amounts[r.pocket_id] ?? ''}
          onChange={(e) => setAmounts({ ...amounts, [r.pocket_id]: e.target.value })}
          hint={`Saldo ${rp(r.available)}`}
        />
      ))}
      <p className={exact ? 'hint' : 'error'} role="status">
        Terisi {rp(sum)} dari {rp(shortfall)}
      </p>
      {borrowed > 0 && (
        <p className="hint" role="status">
          Ini meminjam {rp(borrowed)} dari tabungan. Kembalikan nanti lewat halaman Tabungan.
        </p>
      )}
      {borrowed > 0 && allotment.data?.allotment?.status === 'approved' && (
        <div className="reduce-box">
          <p className="hint">Atau kurangi jatah supaya tidak meminjam dari tabungan:</p>
          {allotment.data.allotment.items
            .filter((i) => i.kind === 'token' && (i.reducible ?? 0) > 0)
            .map((i) => (
              <button
                key={i.id}
                type="button"
                className="btn soft"
                aria-busy={reduce.isPending} disabled={reduce.isPending}
                onClick={() => reduce.mutate({ allotment: allotment.data!.allotment!.id, item: i.id, tokens: (i.tokens ?? 0) - 1 })}
              >
                Kurangi 1 token {i.name} ({rp(i.token_value ?? 0)})
              </button>
            ))}
        </div>
      )}
      {reduce.error && <p className="error" role="alert">{reduce.error.message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn wide" type="submit" aria-busy={busy} disabled={busy || !exact}>Simpan transaksi</button>
      <button className="btn wide soft" type="button" onClick={onBack}>Ubah isian</button>
    </form>
  )
}

export default function RecordSheet({ onClose, bill, preset }: { onClose: () => void; bill?: Bill; preset?: RecordPreset }) {
  const qc = useQueryClient()
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const cats = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const notes = useQuery({ queryKey: ['txn-notes'], queryFn: fetchTxnNotes })
  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const hints = useQuery({ queryKey: ['txn-hints'], queryFn: fetchTxnHints })
  const directBill = bill?.pay_method === 'direct'

  const [kind, setKind] = useState<Kind>(directBill ? 'expense' : (preset?.kind ?? 'token'))
  const [needId, setNeedId] = useState(bill ? String(bill.need_id) : preset?.needId ? String(preset.needId) : '')
  const [tokens, setTokens] = useState(preset?.tokens ? String(preset.tokens) : '1')
  const [paid, setPaid] = useState<string | null>(null)
  const [pickedCat, setPickedCat] = useState<string | null>(preset?.categoryId ? String(preset.categoryId) : null)
  const [amount, setAmount] = useState(directBill && bill?.estimate ? String(Number(bill.estimate)) : (preset?.amount ?? ''))
  const [note, setNote] = useState(preset?.note ?? '')
  const [date, setDate] = useState(today)
  const [preview, setPreview] = useState<{ body: NewTxn; data: TxnPreview } | null>(null)

  const usableNeeds = (needs.data ?? []).filter((n) => !n.archived && !n.is_shortfall)
  const need = usableNeeds.find((n) => String(n.id) === needId) ?? recentNeed(usableNeeds)
  const autoPaid = need ? String(Number(need.token_value) * (Number(tokens) || 0)) : ''
  const paidValue = paid ?? autoPaid

  // Other (kind kosong) boleh dipakai di Masuk maupun Keluar; teksnya wajib.
  const catChoices = (cats.data ?? []).filter((c) => !c.archived && (c.kind === kind || c.kind === null))
  // Kategori bawaan = yang terakhir dipakai untuk jenis ini, selama masih aktif dan cocok (S16).
  const lastCat = kind === 'expense' || kind === 'income' ? hints.data?.[HINT_KEY[kind]].category_id : null
  const categoryId = pickedCat ?? (lastCat && catChoices.some((c) => c.id === lastCat && c.kind !== null) ? String(lastCat) : '')
  const chosenCat = catChoices.find((c) => String(c.id) === categoryId)
  const isOther = !directBill && (kind === 'income' || kind === 'expense') && (!categoryId || chosenCat?.kind === null)

  const toast = useToast()
  const refresh = () => {
    for (const key of TXN_KEYS) qc.invalidateQueries({ queryKey: [key] })
  }
  const done = (tx: Txn) => {
    refresh()
    onClose()
    toast({
      text: 'Transaksi tersimpan',
      action: { label: 'Batalkan', run: () => reverseTransaction(tx.id).then(() => { refresh(); toast({ text: 'Transaksi dibatalkan' }) }, () => toast({ text: 'Gagal membatalkan' })) },
    })
  }

  const body = (): NewTxn => {
    const common = { note: note.trim() || undefined, occurred_on: date || undefined }
    if (kind === 'token') return { type: 'token', need_id: need?.id, tokens: Number(tokens), paid: paidValue || '0', ...common }
    if (directBill) return { type: 'expense', need_id: bill?.need_id, amount, ...common }
    return { type: kind === 'transfer' ? 'expense' : kind, amount, category_id: categoryId ? Number(categoryId) : undefined, ...common }
  }

  const save = useReminderGate((b: NewTxn, confirm) => createTransaction({ ...b, confirm_bill_reminder: confirm }), done)
  const check = useMutation({
    mutationFn: (b: NewTxn) => previewTransaction(b).then((data) => ({ body: b, data })),
    onSuccess: ({ body: b, data }) => {
      if (Number(data.shortfall) > 0) setPreview({ body: b, data })
      else save.mutate(b)
    },
  })

  const recheck = useMutation({
    mutationFn: (b: NewTxn) => previewTransaction(b).then((data) => ({ body: b, data })),
    onSuccess: setPreview,
  })

  const errors = { ...fieldErrors(check.error), ...fieldErrors(save.error) }
  const general = (check.error ?? save.error)?.message
  const busy = check.isPending || save.isPending

  const submit = (e: FormEvent) => {
    e.preventDefault()
    check.mutate(body())
  }

  if (preview) {
    return (
      <Sheet title="Tutup kekurangan" onClose={onClose}>
        <CloseShortfall
          key={`${preview.data.shortfall}-${preview.data.plan.map((r) => r.amount).join()}-${preview.data.options.map((o) => o.available).join()}`}
          preview={preview.data}
          busy={busy}
          error={errors.sources?.[0] ?? (Object.keys(errors).length === 0 ? general : undefined)}
          onBack={() => {
            setPreview(null)
            save.reset()
          }}
          onSave={(sources) => save.mutate({ ...preview.body, sources })}
          onReduced={() => recheck.mutate(preview.body)}
        />
        {save.gate}
      </Sheet>
    )
  }

  const picker = bill ? null : (
    <Segmented
      label="Jenis"
      value={kind}
      options={[
        { id: 'token', label: 'Token' },
        { id: 'expense', label: 'Keluar' },
        { id: 'income', label: 'Masuk' },
        { id: 'transfer', label: 'Pindah' },
      ]}
      onChange={(k) => {
        setKind(k)
        setPickedCat(null)
      }}
    />
  )

  if (kind === 'transfer') {
    return (
      <Sheet title="Catat transaksi" onClose={onClose}>
        <div className="sheet-form">
          {picker}
        </div>
        <TransferForm pockets={pockets.data ?? []} onDone={() => { refresh(); onClose(); toast({ text: 'Pemindahan tersimpan' }) }} />
      </Sheet>
    )
  }

  if (bill) {
    const amountText = directBill ? null : rp(bill.token_value)
    return (
      <Sheet title={`Bayar ${bill.name}`} onClose={onClose}>
        <form className="sheet-form" onSubmit={submit}>
          <dl className="kv">
            <div><dt>Tagihan</dt><dd>{bill.name}</dd></div>
            <div><dt>Tanggal bayar</dt><dd>{new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</dd></div>
            {amountText && <div><dt>Nominal</dt><dd>{amountText}</dd></div>}
          </dl>
          {directBill && (
            <TextField label="Nominal" prefix="Rp" inputMode="decimal" fill={bill.estimate ? { label: 'Perkiraan', value: Number(bill.estimate) } : undefined} value={amount} onChange={(e) => setAmount(e.target.value)} required error={errors.amount?.[0]} hint={bill.estimate ? `Perkiraan ${rp(bill.estimate)}` : undefined} />
          )}
          {general && Object.keys(errors).length === 0 && <p className="error" role="alert">{general}</p>}
          <button className="btn wide" type="submit" aria-busy={busy} disabled={busy || (!directBill && !need)}>Bayar</button>
          {save.gate}
        </form>
      </Sheet>
    )
  }

  return (
    <Sheet title="Catat transaksi" onClose={onClose}>
      <form className="sheet-form" onSubmit={submit}>
        {picker}

        {kind === 'token' ? (
          <>
            <SelectField label="Kebutuhan" value={need ? String(need.id) : ''} onChange={(e) => { setNeedId(e.target.value); setPaid(null) }} required error={errors.need_id?.[0]}>
              {usableNeeds.length === 0 && <option value="">Belum ada kebutuhan</option>}
              {usableNeeds.map((n) => (
                <option key={n.id} value={n.id}>{n.name} ({rp(n.token_value)}/token)</option>
              ))}
            </SelectField>
            {need && freqStatus(need) && (
              <p className="hint" role="status">{freqStatus(need)?.done ? `Pengingat: jatah ${need.name} sudah habis (${freqStatus(need)?.label}).` : `Pengingat: ${freqStatus(need)?.label}, sudah dipakai ${freqStatus(need)?.used}× ${freqStatus(need)?.window}.`}</p>
            )}
            <Stepper label="Jumlah token" min={1} max={999} value={tokens} onChange={(v) => { setTokens(v); setPaid(null) }} error={errors.tokens?.[0]} />
            <TextField label="Uang yang dibayar" prefix="Rp" inputMode="decimal" fill={autoPaid ? { label: 'Pas', value: autoPaid } : undefined} value={paidValue} onChange={(e) => setPaid(e.target.value)} required error={errors.paid?.[0]} hint="Kurang dari nilai token menghasilkan kembalian; lebih perlu ditutup." />
          </>
        ) : directBill ? (
          <TextField label="Jumlah" prefix="Rp" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} required error={errors.amount?.[0]} />
        ) : (
          <>
            <SelectField label="Kategori" value={categoryId} onChange={(e) => setPickedCat(e.target.value)} error={errors.category_id?.[0]}>
              <option value="">Lainnya</option>
              {catChoices.filter((c) => c.kind !== null).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </SelectField>
            <TextField label="Jumlah" prefix="Rp" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} required error={errors.amount?.[0]} />
            {(hints.data?.[HINT_KEY[kind as 'expense' | 'income']]?.amounts ?? []).length > 0 && (
              <div className="quick-amt" role="group" aria-label="Nominal sebelumnya">
                {hints.data![HINT_KEY[kind as 'expense' | 'income']].amounts.map((a) => (
                  <button key={a} type="button" className="chip-btn" onClick={() => setAmount(String(a))}>{rp(a)}</button>
                ))}
              </div>
            )}
          </>
        )}

        {kind !== 'token' && (
          <>
            <TextField
              label={isOther ? 'Keterangan' : 'Catatan (opsional)'}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              required={isOther}
              maxLength={200}
              error={errors.note?.[0]}
            />
            <NoteChips notes={notes.data ?? []} current={note} onPick={setNote} />
          </>
        )}

        <DateField label="Tanggal" max={today()} value={date} onChange={setDate} error={errors.occurred_on?.[0]} />

        {general && Object.keys(errors).length === 0 && <p className="error" role="alert">{general}</p>}
        <button className="btn wide" type="submit" aria-busy={busy} disabled={busy || (kind === 'token' && !need)}>Simpan</button>
        {save.gate}
      </form>
    </Sheet>
  )
}
