import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ApiError, fetchSettings, saveSettings, type Settings } from './api'

type Form = Record<keyof Settings, string>

const toForm = (s: Settings): Form => ({
  period_start_day: String(s.period_start_day),
  notification_email: s.notification_email ?? '',
  kantong_sisa_threshold: s.kantong_sisa_threshold ?? '',
  timezone: s.timezone ?? '',
  default_send_hour: s.default_send_hour === null ? '' : String(s.default_send_hour),
  salary_day: s.salary_day === null ? '' : String(s.salary_day),
  salary_estimate: s.salary_estimate ?? '',
})

const orNull = (v: string) => (v.trim() === '' ? null : v.trim())
const orNullNum = (v: string) => (v.trim() === '' ? null : Number(v))

function toSettings(f: Form): Settings {
  return {
    period_start_day: Number(f.period_start_day),
    notification_email: orNull(f.notification_email),
    kantong_sisa_threshold: orNull(f.kantong_sisa_threshold),
    timezone: orNull(f.timezone),
    default_send_hour: orNullNum(f.default_send_hour),
    salary_day: orNullNum(f.salary_day),
    salary_estimate: orNull(f.salary_estimate),
  }
}

type FieldDef = { name: keyof Settings; label: string; type?: string; hint?: string }

const groups: { title: string; fields: FieldDef[] }[] = [
  {
    title: 'Periode dan zona waktu',
    fields: [
      { name: 'period_start_day', label: 'Tanggal mulai periode', type: 'number', hint: '1 sampai 28. Berlaku mulai periode berikutnya.' },
      { name: 'timezone', label: 'Zona waktu', hint: 'Contoh: Asia/Jakarta' },
    ],
  },
  {
    title: 'Gaji',
    fields: [
      { name: 'salary_day', label: 'Tanggal gajian', type: 'number', hint: '1 sampai 31' },
      { name: 'salary_estimate', label: 'Perkiraan nominal gaji (Rp)', type: 'number' },
    ],
  },
  {
    title: 'Notifikasi',
    fields: [
      { name: 'notification_email', label: 'Email tujuan notifikasi', type: 'email' },
      { name: 'default_send_hour', label: 'Jam pengiriman bawaan', type: 'number', hint: '0 sampai 23' },
      { name: 'kantong_sisa_threshold', label: 'Ambang saran Kantong Sisa (Rp)', type: 'number' },
    ],
  },
]
export default function SettingsPage() {
  const { data, isPending, error } = useQuery({ queryKey: ['settings'], queryFn: fetchSettings })

  if (isPending) return <p className="hint">Memuat pengaturan...</p>
  if (error) return <p className="error" role="alert">{error.message}</p>
  return <SettingsForm initial={data} />
}

function SettingsForm({ initial }: { initial: Settings }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState<Form>(toForm(initial))

  const mutation = useMutation({
    mutationFn: () => saveSettings(toSettings(form)),
    onSuccess: (saved) => {
      queryClient.setQueryData(['settings'], saved)
      setForm(toForm(saved))
    },
  })

  const errors = mutation.error instanceof ApiError ? mutation.error.errors : {}

  function submit(e: FormEvent) {
    e.preventDefault()
    mutation.mutate()
  }

  return (
    <>
      <h1>Pengaturan</h1>
      <form className="form-grid" onSubmit={submit}>
        {groups.map((g) => (
          <section className="card" key={g.title} aria-labelledby={`g-${g.title}`}>
            <h2 id={`g-${g.title}`}>{g.title}</h2>
            {g.fields.map((f) => (
              <label className="field" key={f.name}>
                {f.label}
                <input
                  type={f.type ?? 'text'}
                  step={f.type === 'number' ? 'any' : undefined}
                  inputMode={f.type === 'number' ? 'decimal' : undefined}
                  value={form[f.name]}
                  aria-invalid={errors[f.name] ? true : undefined}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                />
                {f.hint && <span className="hint">{f.hint}</span>}
                {errors[f.name] && (
                  <span className="error" role="alert">
                    {errors[f.name][0]}
                  </span>
                )}
              </label>
            ))}
          </section>
        ))}
        <div className="actions">
          <button className="btn" type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Menyimpan...' : 'Simpan'}
          </button>
          {mutation.isSuccess && <span className="ok" role="status">Tersimpan</span>}
        </div>
      </form>
      <section className="card" aria-labelledby="g-cadangan">
        <h2 id="g-cadangan">Cadangan</h2>
        <p className="hint">Unduh salinan seluruh data. Simpan di tempat yang aman.</p>
        <div className="link-list">
          <a href="/api/backup/sql" download>
            Basis data penuh <span>.sql.gz</span>
          </a>
          <a href="/api/backup/csv" download>
            Satu berkas per tabel <span>ZIP CSV</span>
          </a>
        </div>
      </section>
    </>
  )
}
