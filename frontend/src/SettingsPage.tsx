import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ApiError, fetchSettings, saveSettings, type Settings } from './api'
import Icon, { type IconName } from './Icon'
import { ErrorState, Group, Sheet, TextField } from './ui'
import { rp } from './money'
import { SettingsSkeleton } from './Skeletons'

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

type FieldDef = { name: keyof Settings; label: string; type?: string; hint?: string; icon: IconName; show: (v: string) => string }

const rupiah = (v: string) => rp(v)
const tanggal = (v: string) => `Tanggal ${v}`
const jam = (v: string) => `Jam ${v.padStart(2, '0')}:00`
const apa = (v: string) => v

const groups: { title: string; icon: IconName; fields: FieldDef[] }[] = [
  {
    title: 'Periode dan zona waktu',
    icon: 'calendar',
    fields: [
      { name: 'period_start_day', label: 'Tanggal mulai periode', icon: 'calendar', show: tanggal, type: 'number', hint: '1 sampai 28. Berlaku mulai periode berikutnya.' },
      { name: 'timezone', label: 'Zona waktu', icon: 'globe', show: apa, hint: 'Contoh: Asia/Jakarta' },
    ],
  },
  {
    title: 'Gaji',
    icon: 'wallet',
    fields: [
      { name: 'salary_day', label: 'Tanggal gajian', icon: 'calendar', show: tanggal, type: 'number', hint: '1 sampai 31' },
      { name: 'salary_estimate', label: 'Perkiraan nominal gaji (Rp)', icon: 'wallet', show: rupiah, type: 'number' },
    ],
  },
  {
    title: 'Pengiriman email',
    icon: 'bell',
    fields: [
      { name: 'notification_email', label: 'Email tujuan notifikasi', icon: 'mail', show: apa, type: 'email' },
      { name: 'default_send_hour', label: 'Jam pengiriman bawaan', icon: 'clock', show: jam, type: 'number', hint: '0 sampai 23' },
      { name: 'kantong_sisa_threshold', label: 'Ambang saran Kantong Sisa (Rp)', icon: 'coin', show: rupiah, type: 'number' },
    ],
  },
]
export default function SettingsPage() {
  const { data, isPending, error, refetch, isFetching } = useQuery({ queryKey: ['settings'], queryFn: fetchSettings })

  if (error && !data) return <ErrorState onRetry={() => refetch()} retrying={isFetching} />
  if (isPending) return <SettingsSkeleton />
  return <SettingsForm initial={data} />
}

function SettingsForm({ initial }: { initial: Settings }) {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<FieldDef | null>(null)
  const [draft, setDraft] = useState('')

  const mutation = useMutation({
    mutationFn: (f: Form) => saveSettings(toSettings(f)),
    onSuccess: (saved) => {
      queryClient.setQueryData(['settings'], saved)
      setEditing(null)
    },
  })

  const current = toForm(initial)
  const errors = mutation.error instanceof ApiError ? mutation.error.errors : {}

  function open(f: FieldDef) {
    mutation.reset()
    setDraft(current[f.name])
    setEditing(f)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (editing) mutation.mutate({ ...current, [editing.name]: draft })
  }

  const unset = groups.flatMap((g) => g.fields).filter((f) => current[f.name] === '').length
  return (
    <>
      <h1 className="sr-only">Pengaturan</h1>
      {unset > 0 && (
        <p className="hint onboard" role="note">
          <Icon name="alert" /> Lengkapi {unset} pengaturan di bawah supaya jatah dan pengingat berjalan tepat.
        </p>
      )}
      {groups.map((g) => (
        <Group key={g.title} title={g.title} list>
          {g.fields.map((f) => (
            <button key={f.name} type="button" className="link-row" onClick={() => open(f)}>
              <span className="tile-ic sm"><Icon name={f.icon} /></span>
              <span className="row-main">
                <strong>{f.label}</strong>
                <small>{current[f.name] === '' ? 'Belum diatur' : f.show(current[f.name])}</small>
              </span>
              <Icon name="chev" />
            </button>
          ))}
        </Group>
      ))}
      <Group title="Jenis notifikasi" list>
        <Link to="/pengaturan/notifikasi" className="link-row">
          <span className="tile-ic sm"><Icon name="bell" /></span>
          <span className="row-main">
            <strong>Jenis dan saluran</strong>
            <small>Mati, di app, atau app + email per jenis</small>
          </span>
          <Icon name="chev" />
        </Link>
      </Group>
      <Group title="Data master" list>
        <Link to="/pengaturan/kebutuhan" className="link-row">
          <span className="tile-ic sm">          <Icon name="tag" /></span>
          <span className="row-main">
            <strong>Kebutuhan</strong>
            <small>Tiap kebutuhan punya kantong sendiri</small>
          </span>
          <Icon name="chev" />
        </Link>
      </Group>
      <Group title="Cadangan" list note="Unduh salinan seluruh data. Simpan di tempat yang aman.">
        <a className="link-row" href="/api/backup/sql" download>
          <span className="tile-ic sm"><Icon name="download" /></span>
          <span className="row-main">
            <strong>Basis data penuh</strong>
            <small>.sql.gz</small>
          </span>
          <Icon name="chev" />
        </a>
        <a className="link-row" href="/api/backup/csv" download>
          <span className="tile-ic sm"><Icon name="download" /></span>
          <span className="row-main">
            <strong>Satu berkas per tabel</strong>
            <small>ZIP CSV</small>
          </span>
          <Icon name="chev" />
        </a>
      </Group>

      {editing && (
        <Sheet title={editing.label} onClose={() => setEditing(null)}>
          <form className="sheet-form" onSubmit={submit}>
            <TextField
              label={editing.label}
              hint={editing.hint}
              error={errors[editing.name]?.[0]}
              type={editing.type ?? 'text'}
              step={editing.type === 'number' ? 'any' : undefined}
              inputMode={editing.type === 'number' ? 'decimal' : undefined}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoFocus
            />
            {mutation.error && !Object.keys(errors).length && <p className="error" role="alert">{mutation.error.message}</p>}
            <button className="btn wide" type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Menyimpan...' : 'Simpan'}
            </button>
          </form>
        </Sheet>
      )}
    </>
  )
}
