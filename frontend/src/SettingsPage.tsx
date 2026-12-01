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

const fields: { name: keyof Settings; label: string; type?: string }[] = [
  { name: 'period_start_day', label: 'Tanggal mulai periode (1-28)', type: 'number' },
  { name: 'notification_email', label: 'Email tujuan notifikasi', type: 'email' },
  { name: 'kantong_sisa_threshold', label: 'Ambang saran Kantong Sisa (Rp)', type: 'number' },
  { name: 'timezone', label: 'Zona waktu (mis. Asia/Jakarta)' },
  { name: 'default_send_hour', label: 'Jam pengiriman bawaan (0-23)', type: 'number' },
  { name: 'salary_day', label: 'Tanggal gajian (1-31)', type: 'number' },
  { name: 'salary_estimate', label: 'Perkiraan nominal gaji (Rp)', type: 'number' },
]

export default function SettingsPage() {
  const { data, isPending, error } = useQuery({ queryKey: ['settings'], queryFn: fetchSettings })

  if (isPending) return <p>Memuat pengaturan...</p>
  if (error) return <p role="alert">{error.message}</p>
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
    <form onSubmit={submit}>
      <h2>Pengaturan</h2>
      {fields.map((f) => (
        <label key={f.name}>
          {f.label}
          <input
            type={f.type ?? 'text'}
            step={f.type === 'number' ? 'any' : undefined}
            value={form[f.name]}
            onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
          />
          {errors[f.name] && <span role="alert">{errors[f.name][0]}</span>}
        </label>
      ))}
      <button type="submit" disabled={mutation.isPending}>
        Simpan
      </button>
      {mutation.isSuccess && <p>Tersimpan.</p>}
      <h2>Cadangan</h2>
      <p>
        <a href="/api/backup/sql" download>Unduh cadangan (.sql.gz)</a>
        {' | '}
        <a href="/api/backup/csv" download>Unduh cadangan (ZIP CSV)</a>
      </p>
    </form>
  )
}
