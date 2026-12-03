import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ApiError, createNeed, fetchCategories, fetchNeeds, setNeedArchived, type Need, type NewNeed } from '@/api/api'
import Icon from '@/components/Icon'
import { Chip, DayGrid, EmptyState, ErrorState, PageTitle, Segmented, SelectField, Sheet, Switch, TextField } from '@/components/ui'
import { rp } from '@/lib/money'
import { tokenPalette, tone } from '@/lib/theme'
import { useOutletContext } from 'react-router-dom'
import type { ShellContext } from '@/app/Shell'
import { QuickTokenButton, tokensLeftNote, useQuickToken } from '@/features/home/QuickToken'
import { NeedsSkeleton } from '@/components/Skeletons'


function NeedForm({ onDone }: { onDone: () => void }) {
  const qc = useQueryClient()
  const cats = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [value, setValue] = useState('')
  const [type, setType] = useState<'fixed' | 'flexible'>('flexible')
  const [payMethod, setPayMethod] = useState<'direct' | 'token'>('token')
  const [dueDay, setDueDay] = useState('1')
  const [estimate, setEstimate] = useState('')
  const [shortfall, setShortfall] = useState(false)

  const add = useMutation({
    meta: { success: 'Kebutuhan ditambahkan' },
    mutationFn: createNeed,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['needs'] })
      qc.invalidateQueries({ queryKey: ['bills'] })
      qc.invalidateQueries({ queryKey: ['pockets'] })
      onDone()
    },
  })

  const usable = (cats.data ?? []).filter((c) => !c.archived && c.kind !== 'income')
  const errors = add.error instanceof ApiError ? add.error.errors : {}

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const body: NewNeed = { name, category_id: Number(categoryId), token_value: value, type }
    if (type === 'fixed') {
      body.pay_method = payMethod
      body.due_day = Number(dueDay)
      if (payMethod === 'direct' && estimate) body.estimate = estimate
    }
    if (type === 'flexible' && shortfall) body.is_shortfall = true
    add.mutate(body)
  }

  return (
    <form className="sheet-form" onSubmit={submit}>
      <TextField label="Nama" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} autoFocus autoComplete="off" enterKeyHint="next" error={errors.name?.[0]} />
      <SelectField label="Kategori" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
        <option value="">Pilih kategori</option>
        {usable.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </SelectField>
      <TextField
        label="Nilai satu token"
        prefix="Rp"
        inputMode="decimal"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        required
        hint="Nominal tiap 1 token. Jatahmu dibagi dalam token dengan nilai ini."
        error={errors.token_value?.[0]}
      />
      <Segmented
        label="Jenis"
        hint={type === 'fixed' ? 'Tagihan rutin dengan tanggal jatuh tempo, mis. listrik atau langganan.' : 'Pengeluaran sehari-hari yang jumlahnya berubah-ubah, mis. makan atau ojek.'}
        value={type}
        onChange={setType}
        options={[
          { id: 'flexible', label: 'Fleksibel' },
          { id: 'fixed', label: 'Tetap' },
        ]}
      />
      {type === 'fixed' ? (
        <>
          <Segmented
            label="Cara bayar"
            hint={payMethod === 'direct' ? 'Dibayar langsung saat jatuh tempo, tanpa memakai token.' : 'Tagihan dibayar memakai token kebutuhan ini.'}
            value={payMethod}
            onChange={setPayMethod}
            options={[
              { id: 'token', label: 'Lewat token' },
              { id: 'direct', label: 'Langsung' },
            ]}
          />
          <DayGrid label="Tanggal jatuh tempo" value={dueDay} onChange={setDueDay} max={31} />
          {payMethod === 'direct' && (
            <TextField label="Perkiraan nominal (opsional)" prefix="Rp" inputMode="decimal" value={estimate} onChange={(e) => setEstimate(e.target.value)} error={errors.estimate?.[0]} hint="Dipakai untuk dana tagihan." />
          )}
        </>
      ) : (
        <Switch label="Kantong Tekor" hint="Saldonya boleh minus bila pengeluaran melebihi token." checked={shortfall} onChange={setShortfall} />
      )}
      {add.error && !Object.keys(errors).length && <p className="error" role="alert">{add.error.message}</p>}
      <button className="btn wide" type="submit" aria-busy={add.isPending} disabled={add.isPending}>Simpan</button>
    </form>
  )
}

export default function NeedsPage() {
  const qc = useQueryClient()
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const [open, setOpen] = useState(false)
  const { openRecord } = useOutletContext<ShellContext>()
  const quickToken = useQuickToken(openRecord)
  const archive = useMutation({
    meta: { success: 'Kebutuhan diperbarui' },
    mutationFn: ({ id, archived }: { id: number; archived: boolean }) => setNeedArchived(id, archived),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['needs'] })
      qc.invalidateQueries({ queryKey: ['bills'] })
      qc.invalidateQueries({ queryKey: ['pockets'] })
    },
  })

  const active = needs.data?.filter((n) => !n.archived) ?? []
  const archived = needs.data?.filter((n) => n.archived) ?? []

  const row = (n: Need) => {
    const quick = !n.archived && n.type === 'flexible' && !n.is_shortfall
    const note = quick ? tokensLeftNote(n) : null
    const name = (
      <>
        <strong>{n.name}</strong>
        {note && <small>{note}</small>}
      </>
    )
    return (
    <li key={n.id} className={n.archived ? 'row archived' : 'row'} style={tone(tokenPalette[n.id % tokenPalette.length])}>
      <span className="tile-ic"><Icon name={n.type === 'fixed' ? 'calendar' : 'coin'} /></span>
      {quick ? (
        <button type="button" className="row-main row-btn" onClick={() => openRecord({ needId: n.id })} aria-label={`Catat ${n.name}, ubah isian`}>{name}</button>
      ) : (
        <span className="row-main">{name}</span>
      )}
      <b className="row-amt">{rp(n.token_value)}</b>
      {quick && <QuickTokenButton need={n} run={quickToken.run} busy={quickToken.busyId === n.id} />}
      <button
        type="button"
        className="round small"
        aria-label={`${n.archived ? 'Pulihkan' : 'Arsipkan'} ${n.name}`}
        title={n.archived ? 'Pulihkan' : 'Arsipkan'}
        onClick={() => archive.mutate({ id: n.id, archived: !n.archived })}
      >
        <Icon name={n.archived ? 'restore' : 'archive'} />
      </button>
    </li>
    )
  }

  if (needs.isPending) return <NeedsSkeleton />
  if (needs.isError) return <ErrorState onRetry={() => needs.refetch()} retrying={needs.isFetching} />
  return (
    <>
      <PageTitle title="Kebutuhan" hint="Kantong token untuk pengeluaran rutinmu" />
      <div className="float-add">
        <button type="button" className="round add ext" onClick={() => setOpen(true)} aria-label="Tambah kebutuhan" title="Tambah kebutuhan">
          <Icon name="plus" />Kebutuhan
        </button>
      </div>

      {needs.data?.length === 0 && (
        <EmptyState icon="tag" title="Belum ada kebutuhan" hint="Tiap kebutuhan punya kantong token sendiri.">
          <button type="button" className="btn" onClick={() => setOpen(true)}>Buat kebutuhan pertama</button>
        </EmptyState>
      )}

      {active.length > 0 && <ul className="rows">{active.map(row)}</ul>}
      {quickToken.gate}

      {archived.length > 0 && (
        <details className="fold">
          <summary className="group-title">Diarsipkan <Chip>{archived.length}</Chip><Icon name="chev" /></summary>
          <ul className="rows">{archived.map(row)}</ul>
        </details>
      )}

      {open && (
        <Sheet title="Kebutuhan baru" onClose={() => setOpen(false)}>
          <NeedForm onDone={() => setOpen(false)} />
        </Sheet>
      )}
    </>
  )
}
