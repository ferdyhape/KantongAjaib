import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { GROUPS, useAppearance, type GroupKey } from './appearance'
import { useTheme, type Theme } from './theme'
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

const themeOptions: { id: Theme; label: string }[] = [
  { id: 'auto', label: 'Otomatis' },
  { id: 'light', label: 'Terang' },
  { id: 'dark', label: 'Gelap' },
]

function Choice({ name, label, checked, onChange, style, children }: {
  name: string
  label: string
  checked: boolean
  onChange: () => void
  style?: CSSProperties
  children?: ReactNode
}) {
  return (
    <label className="opt" style={style}>
      <input type="radio" name={name} checked={checked} onChange={onChange} />
      {children}
      {label}
    </label>
  )
}

function AppearanceCard() {
  const { value, set, reset } = useAppearance()
  const { theme, setTheme } = useTheme()
  const simple = (['size', 'density', 'radius', 'motion'] as GroupKey[]).map((k) => GROUPS[k])
  return (
    <Group title="Tampilan" icon="palette" note="Disimpan di perangkat ini saja.">

      <fieldset className="opt-group">
        <legend>Tema</legend>
        <div className="opt-row">
          {themeOptions.map((o) => (
            <Choice key={o.id} name="tema" label={o.label} checked={theme === o.id} onChange={() => setTheme(o.id)} />
          ))}
        </div>
      </fieldset>

      <fieldset className="opt-group">
        <legend>{GROUPS.font.label}</legend>
        <div className="opt-row">
          {GROUPS.font.options.map((o) => (
            <Choice
              key={o.id}
              name="font"
              label={o.label}
              checked={value.font === o.id}
              onChange={() => set('font', o.id)}
              style={{ fontFamily: `${o.family}, system-ui, sans-serif` }}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="opt-group">
        <legend>{GROUPS.accent.label}</legend>
        <div className="opt-row">
          {GROUPS.accent.options.map((o) => (
            <Choice key={o.id} name="accent" label={o.label} checked={value.accent === o.id} onChange={() => set('accent', o.id)}>
              <span className="dot" style={{ background: `oklch(0.55 0.17 ${o.hue})` }} aria-hidden="true" />
            </Choice>
          ))}
        </div>
      </fieldset>

      {simple.map((g) => {
        const key = (Object.keys(GROUPS) as GroupKey[]).find((k) => GROUPS[k] === g)!
        return (
          <fieldset className="opt-group" key={key}>
            <legend>{g.label}</legend>
            <div className="opt-row">
              {g.options.map((o) => (
                <Choice key={o.id} name={key} label={o.label} checked={value[key] === o.id} onChange={() => set(key, o.id)} />
              ))}
            </div>
          </fieldset>
        )
      })}

      <button className="btn secondary" type="button" onClick={reset}>
        Kembalikan ke bawaan
      </button>
    </Group>
  )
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
          <p className="hint">Atur periode, gaji, notifikasi, dan tampilan.</p>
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
      <AppearanceCard />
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
