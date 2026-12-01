import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ApiError, createNeed, fetchCategories, fetchNeeds, setNeedArchived, type NewNeed } from './api'

const rp = (v: string) => `Rp ${Number(v).toLocaleString('id-ID')}`

export default function KebutuhanPage() {
  const qc = useQueryClient()
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const cats = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [value, setValue] = useState('')
  const [type, setType] = useState<'tetap' | 'fleksibel'>('fleksibel')
  const [payMethod, setPayMethod] = useState<'langsung' | 'token'>('token')
  const [dueDay, setDueDay] = useState('1')
  const [tekor, setTekor] = useState(false)

  const done = () => {
    qc.invalidateQueries({ queryKey: ['needs'] })
    qc.invalidateQueries({ queryKey: ['pockets'] })
  }
  const add = useMutation({
    mutationFn: createNeed,
    onSuccess: () => {
      setName('')
      setValue('')
      setTekor(false)
      done()
    },
  })
  const archive = useMutation({
    mutationFn: ({ id, archived }: { id: number; archived: boolean }) => setNeedArchived(id, archived),
    onSuccess: done,
  })

  const usable = (cats.data ?? []).filter((c) => !c.archived && c.kind !== 'masuk')
  const fieldErrors = add.error instanceof ApiError ? add.error.errors : {}

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const body: NewNeed = { name, category_id: Number(categoryId), token_value: value, type }
    if (type === 'tetap') {
      body.pay_method = payMethod
      body.due_day = Number(dueDay)
    }
    if (type === 'fleksibel' && tekor) body.is_tekor = true
    add.mutate(body)
  }

  return (
    <>
      <h1 className="page-title">Kebutuhan</h1>
      <section className="card" aria-labelledby="g-baru">
        <h2 id="g-baru">Kebutuhan baru</h2>
        <form className="form-grid" onSubmit={submit}>
          <label className="field">
            <span>Nama</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
            {fieldErrors.name && <span className="error">{fieldErrors.name[0]}</span>}
          </label>
          <label className="field">
            <span>Kategori</span>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
              <option value="">Pilih kategori</option>
              {usable.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Nilai satu token (Rp)</span>
            <input inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} required />
            {fieldErrors.token_value && <span className="error">{fieldErrors.token_value[0]}</span>}
          </label>
          <label className="field">
            <span>Jenis</span>
            <select value={type} onChange={(e) => setType(e.target.value as 'tetap' | 'fleksibel')}>
              <option value="fleksibel">Fleksibel</option>
              <option value="tetap">Tetap</option>
            </select>
          </label>
          {type === 'tetap' ? (
            <>
              <label className="field">
                <span>Cara bayar</span>
                <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as 'langsung' | 'token')}>
                  <option value="token">Lewat token</option>
                  <option value="langsung">Langsung</option>
                </select>
              </label>
              <label className="field">
                <span>Tanggal jatuh tempo</span>
                <input type="number" min={1} max={31} value={dueDay} onChange={(e) => setDueDay(e.target.value)} required />
              </label>
            </>
          ) : (
            <label className="opt-row">
              <input type="checkbox" checked={tekor} onChange={(e) => setTekor(e.target.checked)} />
              <span>Kantong Tekor (boleh minus)</span>
            </label>
          )}
          {add.error && !Object.keys(fieldErrors).length && <p className="error" role="alert">{add.error.message}</p>}
          <button className="btn" type="submit" disabled={add.isPending}>Tambah kebutuhan</button>
        </form>
      </section>

      <section className="card" aria-labelledby="g-daftar">
        <h2 id="g-daftar">Daftar kebutuhan</h2>
        {needs.data?.length === 0 && <p className="hint">Belum ada kebutuhan.</p>}
        <ul className="need-list">
          {needs.data?.map((n) => (
            <li key={n.id} className={n.archived ? 'need arsip' : 'need'}>
              <span className="ket">
                {n.name}
                <small>
                  {n.type === 'tetap' ? `Tetap, tgl ${n.due_day}` : n.is_tekor ? 'Tekor' : 'Fleksibel'} · {rp(n.token_value)}/token
                </small>
              </span>
              <button type="button" className="btn secondary" onClick={() => archive.mutate({ id: n.id, archived: !n.archived })}>
                {n.archived ? 'Pulihkan' : 'Arsipkan'}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}