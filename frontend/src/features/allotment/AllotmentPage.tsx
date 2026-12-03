import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import {
  addAllotmentItem,
  approveAllotment,
  ApiError,
  createAllotment,
  fetchLoans,
  discardAllotment,
  fetchAllotment,
  fetchNeeds,
  fetchPockets,
  removeAllotmentItem,
  saveAllotmentTemplate,
  updateAllotmentItem,
  type Allotment,
  type AllotmentItem,
  type AllotmentState,
  type FreqBody,
} from '@/api/api'
import { Link } from 'react-router-dom'
import Icon from '@/components/Icon'
import { useReminderGate } from '@/features/home/ReminderGate'
import TokenCalc from '@/features/needs/TokenCalc'
import { noFreq } from '@/features/needs/FreqInfo'
import { Amt, Chip, EmptyState, ErrorState, PageTitle, Segmented, SelectField, Sheet, Stepper, TextField } from '@/components/ui'
import { rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'
import { AllotmentSkeleton } from '@/components/Skeletons'


const periodLabel = (key: string) => {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
}

function messageOf(error: unknown) {
  if (!(error instanceof ApiError)) return error instanceof Error ? error.message : null
  const first = Object.values(error.errors ?? {})[0]
  return first?.[0] ?? error.message
}

/** Semua perubahan jatah mengembalikan keadaan terbaru; simpan ke cache dan segarkan saldo kantong. */
function useAllotmentMutation<V>(fn: (v: V, confirm: boolean) => Promise<AllotmentState>, success: string, onDone?: () => void) {
  const qc = useQueryClient()
  return useReminderGate(
    fn,
    (state) => {
      qc.setQueryData(['allotment'], state)
      qc.invalidateQueries({ queryKey: ['pockets'] })
      onDone?.()
    },
    success,
  )
}

function AddItemForm({ allotment, onDone }: { allotment: Allotment; onDone: () => void }) {
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const [kind, setKind] = useState<'token' | 'savings'>('token')
  const [pick, setPick] = useState('')
  const [tokens, setTokens] = useState('')
  const [freq, setFreq] = useState<FreqBody>(noFreq)
  const [amount, setAmount] = useState('')

  const usedNeeds = new Set(allotment.items.map((i) => i.need_id))
  const usedPockets = new Set(allotment.items.map((i) => i.pocket_id))
  const needOptions = (needs.data ?? []).filter((n) => !n.archived && !usedNeeds.has(n.id))
  const pocketOptions = (pockets.data ?? []).filter((p) => p.kind === 'savings' && !p.archived && !usedPockets.has(p.id))
  const options = kind === 'token' ? needOptions : pocketOptions
  const chosen = options.some((o) => String(o.id) === pick) ? pick : String(options[0]?.id ?? '')

  const add = useAllotmentMutation(
    (_: void, confirm) =>
      addAllotmentItem(allotment.id, {
        ...(kind === 'token' ? { need_id: Number(chosen), tokens: Number(tokens), ...freq } : { pocket_id: Number(chosen), amount }),
        confirm_bill_reminder: confirm,
      }),
    'Butir ditambahkan',
    onDone,
  )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    add.mutate(undefined)
  }

  return (
    <form className="sheet-form" onSubmit={submit}>
      <Segmented
        label="Jenis butir"
        value={kind}
        options={[
          { id: 'token', label: 'Kebutuhan' },
          { id: 'savings', label: 'Tabungan' },
        ]}
        onChange={setKind}
      />
      {options.length === 0 ? (
        <p className="hint">{kind === 'token' ? 'Semua kebutuhan aktif sudah ada di jatah.' : 'Belum ada pecahan tabungan yang bisa ditambahkan.'}</p>
      ) : (
        <SelectField label={kind === 'token' ? 'Kebutuhan' : 'Pecahan'} value={chosen} onChange={(e) => setPick(e.target.value)}>
          {options.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </SelectField>
      )}
      {kind === 'token' ? (
        <>
          <Stepper label="Jumlah token" min={1} max={999} value={tokens} onChange={setTokens} />
          <TokenCalc period={allotment.period} tokenValue={Number(needOptions.find((n) => String(n.id) === chosen)?.token_value ?? 0)} freq={freq} onUse={(n, f) => { setTokens(String(n)); setFreq(f) }} />
        </>
      ) : (
        <TextField label="Nominal" prefix="Rp" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} required />
      )}
      {add.error && <p className="error" role="alert">{messageOf(add.error)}</p>}
      {add.gate}
      <button className="btn wide" type="submit" aria-busy={add.isPending} disabled={add.isPending || options.length === 0}>Tambah</button>
    </form>
  )
}

function EditItemForm({ allotment, item, onDone }: { allotment: Allotment; item: AllotmentItem; onDone: () => void }) {
  const isToken = item.kind === 'token'
  const approved = allotment.status === 'approved'
  const [tokens, setTokens] = useState(String(item.tokens ?? ''))
  const [amount, setAmount] = useState(String(Number(item.amount)))
  const [freq, setFreq] = useState<FreqBody>({ freq_times: item.freq_times ?? null, freq_every: item.freq_every ?? null, freq_unit: item.freq_unit ?? null })

  const save = useAllotmentMutation(
    (_: void, confirm) =>
      updateAllotmentItem(allotment.id, item.id, { ...(isToken ? { tokens: Number(tokens), ...freq } : { amount }), confirm_bill_reminder: confirm }),
    'Butir disimpan',
    onDone,
  )
  const remove = useAllotmentMutation(() => removeAllotmentItem(allotment.id, item.id), 'Butir dihapus', onDone)
  const canRemove = !approved || (isToken && (item.reducible ?? 0) >= (item.tokens ?? 0))
  const error = messageOf(save.error) ?? messageOf(remove.error)

  return (
    <form
      className="sheet-form"
      onSubmit={(e) => {
        e.preventDefault()
        save.mutate(undefined)
      }}
    >
      {isToken ? (
        <>
          <Stepper
            label={`Jumlah token ${item.name}`}
            min={approved ? Math.max(0, (item.tokens ?? 0) - (item.reducible ?? 0)) : 1}
            max={999}
            value={tokens}
            onChange={setTokens}
            hint={`1 token = ${rp(item.token_value ?? 0)}${approved ? ` · bisa dikurangi sampai ${item.reducible ?? 0} token` : ''}`}
          />
          <TokenCalc period={allotment.period} tokenValue={Number(item.token_value ?? 0)} freq={freq} onUse={(n, f) => { setTokens(String(n)); setFreq(f) }} />
        </>
      ) : (
        <TextField
          label={`Nominal ${item.name}`}
          prefix="Rp"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          hint={approved ? 'Hanya bisa ditambah.' : undefined}
        />
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn wide" type="submit" aria-busy={save.isPending} disabled={save.isPending}>Simpan</button>
      {canRemove ? (
        <button className="btn wide soft" type="button" aria-busy={remove.isPending} disabled={remove.isPending} onClick={() => remove.mutate(undefined)}>
          {approved ? 'Kembalikan semua ke Dompet Utama' : 'Buang dari jatah'}
        </button>
      ) : (
        <p className="hint">{isToken ? 'Sebagian token sudah terpakai, jadi butir ini tidak bisa dibuang.' : 'Baris tabungan yang disetujui tidak bisa dibuang.'}</p>
      )}
      {save.gate}
    </form>
  )
}

function StartCard({ state }: { state: AllotmentState }) {
  const loans = useQuery({ queryKey: ['loans'], queryFn: fetchLoans })
  const start = useAllotmentMutation(createAllotment, 'Jatah dimulai')
  const options = [
    ...(state.can_copy ? [{ id: 'copy' as const, title: 'Salin periode lalu', note: `Dari ${periodLabel(state.previous_period ?? state.period)}`, icon: 'copy' as const }] : []),
    ...(state.has_template ? [{ id: 'template' as const, title: 'Pakai template', note: 'Susunan standar yang tersimpan', icon: 'doc' as const }] : []),
    { id: 'blank' as const, title: 'Mulai dari nol', note: 'Tambah butir satu per satu', icon: 'plus' as const },
  ]

  return (
    <section aria-labelledby="h-start" className="section-group">
      <div className="sec-head"><h2 id="h-start">Buat jatah {periodLabel(state.period)}</h2></div>
      {loans.data && Number(loans.data.total_owed) > 0 && (
        <Link to="/savings?repay=1" className="link-row" role="status">
          <span className="tile-ic sm"><Icon name="bag" /></span>
          <span className="row-main">
            <strong>Ada pinjaman tabungan {rp(loans.data.total_owed)}</strong>
            <small>Pertimbangkan menyisihkan jatah untuk mengembalikannya</small>
          </span>
          <Icon name="chev" />
        </Link>
      )}
      <ul className="rows">
        {options.map((o, i) => (
          <li key={o.id} className="row" style={tone(categoryPalette[i % categoryPalette.length])}>
            <span className="tile-ic"><Icon name={o.icon} /></span>
            <button type="button" className="row-main row-btn" aria-busy={start.isPending} disabled={start.isPending} onClick={() => start.mutate(o.id)}>
              <strong>{o.title}</strong>
              <small>{o.note}</small>
            </button>
            <Icon name="chev" />
          </li>
        ))}
      </ul>
      {start.error && <p className="error" role="alert">{messageOf(start.error)}</p>}
    </section>
  )
}

export default function AllotmentPage() {
  const query = useQuery({ queryKey: ['allotment'], queryFn: fetchAllotment })
  const [dialog, setDialog] = useState<{ kind: 'add' } | { kind: 'edit'; id: number } | null>(null)
  const close = () => setDialog(null)

  const approve = useAllotmentMutation((id: number, confirm) => approveAllotment(id, { confirm_bill_reminder: confirm }), 'Jatah disetujui')
  const discard = useAllotmentMutation((id: number) => discardAllotment(id), 'Draf dibuang')
  const template = useAllotmentMutation((id: number) => saveAllotmentTemplate(id), 'Template disimpan')
  const [note, setNote] = useState<string | null>(null)

  const state = query.data
  if (!state) {
    return (
      <>
        <PageTitle title="Jatah" hint="Atur jatah token bulan ini" />
        {query.isError ? <ErrorState onRetry={() => query.refetch()} retrying={query.isFetching} /> : <AllotmentSkeleton />}
      </>
    )
  }

  const a = state.allotment
  const draft = a?.status === 'draft'
  const error = messageOf(approve.error) ?? messageOf(discard.error) ?? messageOf(template.error)
  const editing = a && dialog?.kind === 'edit' ? a.items.find((i) => i.id === dialog.id) : undefined

  return (
    <>
      <PageTitle title="Jatah" hint="Atur jatah token bulan ini" />
      <section className="balance" aria-label="Ringkasan jatah">
        <div>
          <p className="lbl">Jatah {periodLabel(state.period)} {a && <Chip tone={draft ? 'warn' : 'accent'}>{draft ? 'Draf' : 'Disetujui'}</Chip>}</p>
          <p className="amt">{rp(a?.total ?? 0)}</p>
        </div>
        <p className="lbl">Saldo Dompet Utama <Amt v={state.main_balance} /></p>
      </section>

      {state.blocked_by && draft && (
        <p className="hint" role="status">Tutup bulan {periodLabel(state.blocked_by)} dulu sebelum jatah ini bisa disetujui.</p>
      )}

      {!a ? (
        <StartCard state={state} />
      ) : (
        <>
          <section aria-labelledby="h-items" className="section-group">
            <div className="sec-head"><h2 id="h-items">Butir jatah</h2></div>
            {a.items.length === 0 ? (
              <EmptyState icon="wallet" title="Belum ada butir" hint="Tambahkan kebutuhan atau tabungan yang akan dibagi bulan ini.">
                <button type="button" className="btn" onClick={() => setDialog({ kind: 'add' })}>Tambah butir</button>
              </EmptyState>
            ) : (
              <ul className="rows">
                {a.items.map((i, n) => (
                  <li key={i.id} className="row" style={tone(categoryPalette[n % categoryPalette.length])}>
                    <span className="tile-ic"><Icon name={i.kind === 'token' ? 'tag' : 'bag'} /></span>
                    <button type="button" className="row-main row-btn" onClick={() => setDialog({ kind: 'edit', id: i.id })} aria-label={`Ubah ${i.name}`}>
                      <strong>{i.name} {i.inactive && <Chip tone="bad">Nonaktif</Chip>}</strong>
                      {i.kind === 'token' && <small>{i.tokens} token × {rp(i.token_value ?? 0)}</small>}
                    </button>
                    <b className="row-amt">{rp(i.amount)}</b>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="stack-actions">
            {error && <p className="error" role="alert">{error}</p>}
            {note && <p className="hint" role="status">{note}</p>}
            {draft && (
              <button type="button" className="btn wide" aria-busy={approve.isPending} disabled={approve.isPending || a.items.length === 0} onClick={() => approve.mutate(a.id)}>
                Setujui jatah
              </button>
            )}
            <button
              type="button"
              className="btn wide soft"
              aria-busy={template.isPending} disabled={template.isPending || a.items.length === 0}
              onClick={() => template.mutate(a.id, { onSuccess: () => setNote('Template tersimpan.') })}
            >
              Simpan sebagai template
            </button>
            {draft && (
              <button type="button" className="btn wide soft" aria-busy={discard.isPending} disabled={discard.isPending} onClick={() => discard.mutate(a.id, { onSuccess: () => setNote(null) })}>
                Buang draf
              </button>
            )}
          </div>

          <div className="float-add">
            <button type="button" className="round add ext" onClick={() => setDialog({ kind: 'add' })} aria-label="Tambah butir" title="Tambah butir">
              <Icon name="plus" />Butir
            </button>
          </div>
        </>
      )}

      {a && dialog?.kind === 'add' && (
        <Sheet title="Tambah butir jatah" onClose={close}>
          <AddItemForm allotment={a} onDone={close} />
        </Sheet>
      )}
      {a && editing && (
        <Sheet title={editing.name} onClose={close}>
          <EditItemForm allotment={a} item={editing} onDone={close} />
        </Sheet>
      )}
      {approve.gate}
    </>
  )
}
