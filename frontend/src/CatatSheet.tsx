import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import {
  ApiError,
  createTransaction,
  fetchCategories,
  fetchNeeds,
  fetchTxnNotes,
  previewTransaction,
  type NewTxn,
  type TxnPreview,
} from './api'
import { Segmented, SelectField, Sheet, TextField } from './ui'

type Kind = 'token' | 'masuk' | 'keluar'

const rp = (v: string | number) => `Rp ${Number(v).toLocaleString('id-ID')}`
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
}: {
  preview: TxnPreview
  busy: boolean
  error?: string
  onBack: () => void
  onSave: (sources: { pocket_id: number; amount: string }[]) => void
}) {
  const shortfall = Number(preview.shortfall)
  const [amounts, setAmounts] = useState<Record<number, string>>(() =>
    Object.fromEntries(preview.plan.map((r) => [r.pocket_id, String(Number(r.amount))])),
  )

  const rows = preview.options.filter((o) => o.kind !== 'tabungan' ? Number(o.available) > 0 : true)
  const sum = rows.reduce((s, r) => s + (Number(amounts[r.pocket_id]) || 0), 0)
  const borrowed = rows
    .filter((r) => r.kind === 'tabungan')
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
          inputMode="decimal"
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
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn wide" type="submit" disabled={busy || !exact}>Simpan transaksi</button>
      <button className="btn wide soft" type="button" onClick={onBack}>Ubah isian</button>
    </form>
  )
}

export default function CatatSheet({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const cats = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const notes = useQuery({ queryKey: ['txn-notes'], queryFn: fetchTxnNotes })

  const [kind, setKind] = useState<Kind>('token')
  const [needId, setNeedId] = useState('')
  const [tokens, setTokens] = useState('1')
  const [paid, setPaid] = useState<string | null>(null)
  const [categoryId, setCategoryId] = useState('')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [date, setDate] = useState('')
  const [preview, setPreview] = useState<{ body: NewTxn; data: TxnPreview } | null>(null)

  const usableNeeds = (needs.data ?? []).filter((n) => !n.archived && !n.is_tekor)
  const need = usableNeeds.find((n) => String(n.id) === needId) ?? usableNeeds[0]
  const autoPaid = need ? String(Number(need.token_value) * (Number(tokens) || 0)) : ''
  const paidValue = paid ?? autoPaid

  // Other (kind kosong) boleh dipakai di Masuk maupun Keluar; teksnya wajib.
  const catChoices = (cats.data ?? []).filter((c) => !c.archived && (c.kind === kind || c.kind === null))
  const chosenCat = catChoices.find((c) => String(c.id) === categoryId)
  const isOther = kind !== 'token' && (!categoryId || chosenCat?.kind === null)

  const done = () => {
    for (const key of ['pockets', 'transactions', 'loans', 'txn-notes']) qc.invalidateQueries({ queryKey: [key] })
    onClose()
  }

  const body = (): NewTxn => {
    const common = { note: note.trim() || undefined, occurred_on: date || undefined }
    if (kind === 'token') return { type: 'token', need_id: need?.id, tokens: Number(tokens), paid: paidValue || '0', ...common }
    return { type: kind, amount, category_id: categoryId ? Number(categoryId) : undefined, ...common }
  }

  const save = useMutation({ mutationFn: createTransaction, onSuccess: done })
  const check = useMutation({
    mutationFn: (b: NewTxn) => previewTransaction(b).then((data) => ({ body: b, data })),
    onSuccess: ({ body: b, data }) => {
      if (Number(data.shortfall) > 0) setPreview({ body: b, data })
      else save.mutate(b)
    },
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
          preview={preview.data}
          busy={busy}
          error={errors.sources?.[0] ?? (Object.keys(errors).length === 0 ? general : undefined)}
          onBack={() => {
            setPreview(null)
            save.reset()
          }}
          onSave={(sources) => save.mutate({ ...preview.body, sources })}
        />
      </Sheet>
    )
  }

  return (
    <Sheet title="Catat transaksi" onClose={onClose}>
      <form className="sheet-form" onSubmit={submit}>
        <Segmented
          label="Jenis"
          value={kind}
          options={[
            { id: 'token', label: 'Token' },
            { id: 'keluar', label: 'Keluar' },
            { id: 'masuk', label: 'Masuk' },
          ]}
          onChange={(k) => {
            setKind(k)
            setCategoryId('')
          }}
        />

        {kind === 'token' ? (
          <>
            <SelectField label="Kebutuhan" value={need ? String(need.id) : ''} onChange={(e) => { setNeedId(e.target.value); setPaid(null) }} required error={errors.need_id?.[0]}>
              {usableNeeds.length === 0 && <option value="">Belum ada kebutuhan</option>}
              {usableNeeds.map((n) => (
                <option key={n.id} value={n.id}>{n.name} ({rp(n.token_value)}/token)</option>
              ))}
            </SelectField>
            <TextField label="Jumlah token" type="number" min={1} inputMode="numeric" value={tokens} onChange={(e) => { setTokens(e.target.value); setPaid(null) }} required error={errors.tokens?.[0]} />
            <TextField label="Uang yang dibayar" prefix="Rp" inputMode="decimal" value={paidValue} onChange={(e) => setPaid(e.target.value)} required error={errors.paid?.[0]} hint="Kurang dari nilai token menghasilkan kembalian; lebih perlu ditutup." />
          </>
        ) : (
          <>
            <SelectField label="Kategori" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} error={errors.category_id?.[0]}>
              <option value="">Other (isi teks)</option>
              {catChoices.filter((c) => c.kind !== null).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </SelectField>
            <TextField label="Jumlah" prefix="Rp" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} required error={errors.amount?.[0]} />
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
              list="txn-notes"
              error={errors.note?.[0]}
            />
            <datalist id="txn-notes">
              {(notes.data ?? []).map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </>
        )}

        <TextField label="Tanggal (kosong = hari ini)" type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} error={errors.occurred_on?.[0]} />

        {general && Object.keys(errors).length === 0 && <p className="error" role="alert">{general}</p>}
        <button className="btn wide" type="submit" disabled={busy || (kind === 'token' && !need)}>Simpan</button>
      </form>
    </Sheet>
  )
}
