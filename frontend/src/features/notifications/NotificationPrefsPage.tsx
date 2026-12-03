import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { fetchNotifPrefs, saveNotifPrefs, type NotifGroup, type NotifMode, type NotifType } from '@/api/api'
import Icon from '@/components/Icon'
import { ErrorState, Group, HourPicker, PageTitle, PresetChips, Segmented, SelectField, Sheet, Stepper, Switch } from '@/components/ui'
import { SettingsSkeleton } from '@/components/Skeletons'

const modes: { id: NotifMode; label: string }[] = [
  { id: 'off', label: 'Mati' },
  { id: 'app', label: 'Di app' },
  { id: 'email', label: 'App + email' },
]
const modeLabel = (m: NotifMode) => modes.find((o) => o.id === m)?.label ?? m

export default function NotificationPrefsPage() {
  const { data, isPending, error, refetch, isRefetching } = useQuery({ queryKey: ['notif-prefs'], queryFn: fetchNotifPrefs })
  const qc = useQueryClient()
  const [editing, setEditing] = useState<NotifType | null>(null)
  const save = useMutation({
    meta: { success: 'Pengaturan notifikasi disimpan' },
    mutationFn: saveNotifPrefs,
    onSuccess: (d) => {
      qc.setQueryData(['notif-prefs'], d)
      qc.invalidateQueries({ queryKey: ['notifications'] })
      setEditing(null)
    },
  })

  if (isPending) return <SettingsSkeleton />
  if (error) return <ErrorState onRetry={() => refetch()} retrying={isRefetching} />

  return (
    <>
      <PageTitle title="Pengaturan notifikasi" hint="Pilih kapan dan bagaimana diingatkan" />
      {data.groups.map((g: NotifGroup) => (
        <Group key={g.key} title={g.label} list>
          <div className="notif-group-mode">
            <Segmented label={`Mode ${g.label}`} value={g.mode} options={modes} onChange={(m) => save.mutate({ groups: { [g.key]: { mode: m } } })} />
          </div>
          {g.types.map((t) => (
            <button key={t.key} type="button" className="link-row" onClick={() => { save.reset(); setEditing(t) }}>
              <span className="tile-ic sm"><Icon name="bell" /></span>
              <span className="row-main">
                <strong>{t.label}</strong>
              </span>
              <span className="row-icons" role="img" aria-label={`${modeLabel(t.mode)}${t.important ? ', penting' : ''}${t.custom_mode ? ', diatur sendiri' : ''}`}>
                {t.mode === 'off' && <Icon name="close" />}
                {t.mode === 'email' && <Icon name="mail" />}
                {t.important && <span className="on"><Icon name="alert" /></span>}
                {t.custom_mode && <Icon name="pencil" />}
              </span>
              <Icon name="chev" />
            </button>
          ))}
        </Group>
      ))}
      {editing && <TypeSheet t={editing} pending={save.isPending} error={save.error?.message} onClose={() => setEditing(null)} onSave={(p) => save.mutate({ types: { [editing.key]: p } })} />}
    </>
  )
}

function TypeSheet({ t, pending, error, onClose, onSave }: {
  t: NotifType
  pending: boolean
  error?: string
  onClose: () => void
  onSave: (p: { mode: NotifMode | null; important: boolean; send_hour: number | null; percent?: number | null }) => void
}) {
  const [mode, setMode] = useState<string>(t.custom_mode ?? '')
  const [important, setImportant] = useState(t.important)
  const [hour, setHour] = useState(t.send_hour === null ? '' : String(t.send_hour))
  const [percent, setPercent] = useState(t.percent === null ? '' : String(t.percent))

  function submit(e: FormEvent) {
    e.preventDefault()
    onSave({
      mode: (mode || null) as NotifMode | null,
      important,
      send_hour: hour === '' ? null : Number(hour),
      ...(t.has_percent ? { percent: percent === '' ? null : Number(percent) } : {}),
    })
  }

  return (
    <Sheet title={t.label} onClose={onClose}>
      <form className="sheet-form" onSubmit={submit}>
        <p className="hint">{t.description}</p>
        <SelectField label="Mode" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="">Ikut grup</option>
          {modes.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </SelectField>
        <Switch label="Penting" hint="Email dikirim langsung, tidak menunggu ringkasan harian." checked={important} onChange={setImportant} />
        <HourPicker label="Jam kirim" defaultLabel="Pakai jam bawaan" value={hour} onChange={setHour} />
        {t.has_percent && (
          <>
            <PresetChips label="Pilihan cepat" value={percent} options={[20, 50, 75, 80, 90, 100].map((n) => ({ id: String(n), label: `${n}%` }))} onChange={setPercent} />
            <Stepper label="Ambang (%)" value={percent} min={1} max={100} step={5} unit="%" hint="Persen dari jatah periode. Ambang per kebutuhan lebih diutamakan." onChange={setPercent} />
          </>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn wide" type="submit" aria-busy={pending} disabled={pending}>{pending ? 'Menyimpan...' : 'Simpan'}</button>
      </form>
    </Sheet>
  )
}
