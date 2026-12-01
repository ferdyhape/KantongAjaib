import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ApiError, fetchSettings, saveSettings, type Settings } from './api'
import Icon, { type IconName } from './Icon'
import { Group, TextField } from './ui'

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

const groups: { title: string; icon: IconName; fields: FieldDef[] }[] = [
  {
    title: 'Periode dan zona waktu',
    icon: 'calendar',
    fields: [
      { name: 'period_start_day', label: 'Tanggal mulai periode', type: 'number', hint: '1 sampai 28. Berlaku mulai periode berikutnya.' },
      { name: 'timezone', label: 'Zona waktu', hint: 'Contoh: Asia/Jakarta' },
    ],
  },
  {
    title: 'Gaji',
    icon: 'wallet',
    fields: [
      { name: 'salary_day', label: 'Tanggal gajian', type: 'number', hint: '1 sampai 31' },
      { name: 'salary_estimate', label: 'Perkiraan nominal gaji (Rp)', type: 'number' },
    ],
  },
  {
    title: 'Notifikasi',
    icon: 'bell',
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
      <div className="page-head">
        <div>
          <h1>Pengaturan</h1>
          <p className="hint">Atur periode, gaji, dan notifikasi.</p>
        </div>
      </div>
      <form className="stack" onSubmit={submit}>
        {groups.map((g) => (
          <Group key={g.title} title={g.title} icon={g.icon}>
            {g.fields.map((f) => (
              <TextField
                key={f.name}
                label={f.label}
                hint={f.hint}
                error={errors[f.name]?.[0]}
                type={f.type ?? 'text'}
                step={f.type === 'number' ? 'any' : undefined}
                inputMode={f.type === 'number' ? 'decimal' : undefined}
                value={form[f.name]}
                onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
              />
            ))}
          </Group>
        ))}
        <div className="actions">
          <button className="btn wide" type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Menyimpan...' : 'Simpan pengaturan'}
          </button>
          {mutation.isSuccess && <span className="ok" role="status">Tersimpan</span>}
        </div>
      </form>
      <Group title="Cadangan" icon="download" note="Unduh salinan seluruh data. Simpan di tempat yang aman.">
        <a className="link-row" href="/api/backup/sql" download>
          <span className="tile-ic"><Icon name="download" /></span>
          <span className="row-main">
            <strong>Basis data penuh</strong>
            <small>.sql.gz</small>
          </span>
          <Icon name="chev" />
        </a>
        <a className="link-row" href="/api/backup/csv" download>
          <span className="tile-ic"><Icon name="download" /></span>
          <span className="row-main">
            <strong>Satu berkas per tabel</strong>
            <small>ZIP CSV</small>
          </span>
          <Icon name="chev" />
        </a>
      </Group>
    </>
  )
}
