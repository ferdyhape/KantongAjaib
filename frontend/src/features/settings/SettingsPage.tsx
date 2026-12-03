import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ApiError, fetchSettings, saveSettings, type Settings, type User } from '@/api/api'
import Icon, { type IconName } from '@/components/Icon'
import { DayGrid, ErrorState, Group, HourPicker, PageTitle, Sheet, TextField, TimezonePicker } from '@/components/ui'
import { rp } from '@/lib/money'
import { SettingsSkeleton } from '@/components/Skeletons'

type Form = Record<keyof Settings, string>

const toForm = (s: Settings): Form => ({
  period_start_day: String(s.period_start_day),
  notification_email: s.notification_email ?? '',
  leftover_threshold: s.leftover_threshold ?? '',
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
    leftover_threshold: orNull(f.leftover_threshold),
    timezone: orNull(f.timezone),
    default_send_hour: orNullNum(f.default_send_hour),
    salary_day: orNullNum(f.salary_day),
    salary_estimate: orNull(f.salary_estimate),
  }
}

type FieldDef = { name: keyof Settings; label: string; type?: 'day28' | 'day31' | 'hour' | 'money' | 'timezone' | 'email'; hint?: string; icon: IconName; show: (v: string) => string }

const asMoney = (v: string) => rp(v)
const dayText = (v: string) => `Tanggal ${v}`
const hourText = (v: string) => `Jam ${v.padStart(2, '0')}:00`
const plain = (v: string) => v

const groups: { title: string; icon: IconName; fields: FieldDef[] }[] = [
  {
    title: 'Periode dan zona waktu',
    icon: 'calendar',
    fields: [
      { name: 'period_start_day', label: 'Tanggal mulai periode', icon: 'calendar', show: dayText, type: 'day28', hint: 'Hari pertama periode anggaranmu. Jatah tiap kebutuhan dihitung per periode, biasanya tanggal gajian. Berlaku mulai periode berikutnya.' },
      { name: 'timezone', label: 'Zona waktu', icon: 'globe', show: plain, type: 'timezone', hint: 'Menentukan kapan hari berganti dan jam kirim email. Pilih sesuai tempat tinggalmu. Perlu diisi agar email terkirim.' },
    ],
  },
  {
    title: 'Gaji',
    icon: 'wallet',
    fields: [
      { name: 'salary_day', label: 'Tanggal gajian', icon: 'calendar', show: dayText, type: 'day31', hint: 'Pada tanggal ini kamu diingatkan untuk mencatat gaji supaya Dompet Utama sesuai.' },
      { name: 'salary_estimate', label: 'Perkiraan nominal gaji', icon: 'wallet', show: asMoney, type: 'money', hint: 'Dipakai sebagai patokan: kamu diingatkan saat saldo Dompet Utama tinggal sedikit dibanding gaji ini. Tidak dicatat sebagai pemasukan.' },
    ],
  },
  {
    title: 'Pengiriman email',
    icon: 'bell',
    fields: [
      { name: 'notification_email', label: 'Email tujuan notifikasi', icon: 'mail', show: plain, type: 'email', hint: 'Alamat yang menerima pengingat dan ringkasan harian lewat email. Tanpa alamat ini, notifikasi hanya tampil di app.' },
      { name: 'default_send_hour', label: 'Jam pengiriman bawaan', icon: 'clock', show: hourText, type: 'hour', hint: 'Jam kirim email jika sebuah notifikasi tidak punya jam sendiri.' },
      { name: 'leftover_threshold', label: 'Ambang saran Kantong Sisa', icon: 'coin', show: asMoney, type: 'money', hint: 'Bila saldo Kantong Sisa melewati nominal ini, kamu diingatkan bahwa sisa sudah menumpuk. Kosongkan untuk mematikan pengingat ini.' },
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
  const me = queryClient.getQueryData<User | null>(['me'])
  const canBackup = me?.can_backup === true
  const [editing, setEditing] = useState<FieldDef | null>(null)
  const [draft, setDraft] = useState('')

  const mutation = useMutation({
    meta: { success: 'Pengaturan disimpan' },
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

  function renderEditor() {
    if (!editing) return null
    const common = { label: editing.label, hint: editing.hint, error: errors[editing.name]?.[0] }
    switch (editing.type) {
      case 'day28':
        return <DayGrid {...common} value={draft} max={28} onChange={setDraft} />
      case 'day31':
        return <DayGrid {...common} value={draft} max={31} onChange={setDraft} />
      case 'hour':
        return <HourPicker {...common} value={draft} defaultLabel="Pakai jam bawaan" onChange={setDraft} />
      case 'timezone':
        return <TimezonePicker {...common} value={draft} onChange={setDraft} />
      case 'money':
        return <TextField {...common} prefix="Rp" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
      case 'email':
        return (
          <>
            <TextField {...common} type="email" autoComplete="email" enterKeyHint="done" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
            {me?.email && draft !== me.email && (
              <div className="quick-amt"><button type="button" className="chip-btn" onClick={() => setDraft(me.email)}>Pakai email akun</button></div>
            )}
          </>
        )
      default:
        return <TextField {...common} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
    }
  }

  const unset = groups.flatMap((g) => g.fields).filter((f) => current[f.name] === '').length
  return (
    <>
      <PageTitle title="Pengaturan" hint="Atur akun dan preferensi" />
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
      <Group title="Jenis notifikasi" list note="Atur notifikasi mana yang tampil di app atau dikirim lewat email.">
        <Link to="/settings/notifications" className="link-row">
          <span className="tile-ic sm"><Icon name="bell" /></span>
          <span className="row-main">
            <strong>Jenis dan saluran</strong>
          </span>
          <Icon name="chev" />
        </Link>
      </Group>
      <Group title="Data master" list note="Daftar kebutuhan yang kamu jatah tiap periode, misalnya listrik atau makan.">
        <Link to="/needs" className="link-row">
          <span className="tile-ic sm">          <Icon name="tag" /></span>
          <span className="row-main">
            <strong>Kebutuhan</strong>
          </span>
          <Icon name="chev" />
        </Link>
      </Group>
      {canBackup && (
      <Group title="Cadangan" list note="Unduh salinan seluruh data. Simpan di tempat yang aman.">
        <a className="link-row" href="/api/backup/sql" download>
          <span className="tile-ic sm"><Icon name="download" /></span>
          <span className="row-main">
            <strong>Basis data penuh</strong>
          </span>
          <Icon name="chev" />
        </a>
        <a className="link-row" href="/api/backup/csv" download>
          <span className="tile-ic sm"><Icon name="download" /></span>
          <span className="row-main">
            <strong>Satu berkas per tabel</strong>
          </span>
          <Icon name="chev" />
        </a>
      </Group>
      )}
      {editing && (
        <Sheet title={editing.label} onClose={() => setEditing(null)}>
          <form className="sheet-form" onSubmit={submit}>
            {renderEditor()}
            {mutation.error && !Object.keys(errors).length && <p className="error" role="alert">{mutation.error.message}</p>}
            <button className="btn wide" type="submit" aria-busy={mutation.isPending} disabled={mutation.isPending}>
              {mutation.isPending ? 'Menyimpan...' : 'Simpan'}
            </button>
          </form>
        </Sheet>
      )}
    </>
  )
}
