import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { TFunction } from 'i18next'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { fetchNotifPrefs, saveNotifPrefs, type NotifGroup, type NotifMode, type NotifType } from '@/api/api'
import Icon from '@/components/Icon'
import { ErrorState, Group, HourPicker, PageTitle, PresetChips, Segmented, SelectField, Sheet, Stepper, Switch } from '@/components/ui'
import { SettingsSkeleton } from '@/components/Skeletons'

const modeOptions = (t: TFunction): { id: NotifMode; label: string }[] => [
  { id: 'off', label: t('notifPrefs.modeOff') },
  { id: 'app', label: t('notifPrefs.modeApp') },
  { id: 'email', label: t('notifPrefs.modeEmail') },
]

export default function NotificationPrefsPage() {
  const { t } = useTranslation()
  const modes = modeOptions(t)
  const modeLabel = (m: NotifMode) => modes.find((o) => o.id === m)?.label ?? m
  const { data, isPending, error, refetch, isRefetching } = useQuery({ queryKey: ['notif-prefs'], queryFn: fetchNotifPrefs })
  const qc = useQueryClient()
  const [editing, setEditing] = useState<NotifType | null>(null)
  const save = useMutation({
    meta: { success: t('notifPrefs.saved') },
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
      <PageTitle title={t('notifPrefs.title')} hint={t('notifPrefs.hint')} />
      {data.groups.map((g: NotifGroup) => (
        <Group key={g.key} title={g.label} list>
          <div className="notif-group-mode">
            <Segmented label={t('notifPrefs.modeOf', { name: g.label })} value={g.mode} options={modes} onChange={(m) => save.mutate({ groups: { [g.key]: { mode: m } } })} />
          </div>
          {g.types.map((ty) => (
            <button key={ty.key} type="button" className="link-row" onClick={() => { save.reset(); setEditing(ty) }}>
              <span className="tile-ic sm"><Icon name="bell" /></span>
              <span className="row-main">
                <strong>{ty.label}</strong>
              </span>
              <span className="row-icons" role="img" aria-label={`${modeLabel(ty.mode)}${ty.important ? t('notifPrefs.importantSuffix') : ''}${ty.custom_mode ? t('notifPrefs.customSuffix') : ''}`}>
                {ty.mode === 'off' && <Icon name="close" />}
                {ty.mode === 'email' && <Icon name="mail" />}
                {ty.important && <span className="on"><Icon name="alert" /></span>}
                {ty.custom_mode && <Icon name="pencil" />}
              </span>
              <Icon name="chev" />
            </button>
          ))}
        </Group>
      ))}
      {editing && <TypeSheet type={editing} modes={modes} pending={save.isPending} error={save.error?.message} onClose={() => setEditing(null)} onSave={(p) => save.mutate({ types: { [editing.key]: p } })} />}
    </>
  )
}

function TypeSheet({ type, modes, pending, error, onClose, onSave }: {
  type: NotifType
  modes: { id: NotifMode; label: string }[]
  pending: boolean
  error?: string
  onClose: () => void
  onSave: (p: { mode: NotifMode | null; important: boolean; send_hour: number | null; percent?: number | null }) => void
}) {
  const { t } = useTranslation()
  const [mode, setMode] = useState<string>(type.custom_mode ?? '')
  const [important, setImportant] = useState(type.important)
  const [hour, setHour] = useState(type.send_hour === null ? '' : String(type.send_hour))
  const [percent, setPercent] = useState(type.percent === null ? '' : String(type.percent))

  function submit(e: FormEvent) {
    e.preventDefault()
    onSave({
      mode: (mode || null) as NotifMode | null,
      important,
      send_hour: hour === '' ? null : Number(hour),
      ...(type.has_percent ? { percent: percent === '' ? null : Number(percent) } : {}),
    })
  }

  return (
    <Sheet title={type.label} onClose={onClose}>
      <form className="sheet-form" onSubmit={submit}>
        <p className="hint">{type.description}</p>
        <SelectField label={t('notifPrefs.mode')} value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="">{t('notifPrefs.followGroup')}</option>
          {modes.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </SelectField>
        <Switch label={t('notifPrefs.important')} hint={t('notifPrefs.importantHint')} checked={important} onChange={setImportant} />
        <HourPicker label={t('notifPrefs.sendHour')} defaultLabel={t('notifPrefs.defaultHour')} value={hour} onChange={setHour} />
        {type.has_percent && (
          <>
            <PresetChips label={t('notifPrefs.quickPick')} value={percent} options={[20, 50, 75, 80, 90, 100].map((n) => ({ id: String(n), label: `${n}%` }))} onChange={setPercent} />
            <Stepper label={t('notifPrefs.threshold')} value={percent} min={1} max={100} step={5} unit="%" hint={t('notifPrefs.thresholdHint')} onChange={setPercent} />
          </>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn wide" type="submit" aria-busy={pending} disabled={pending}>{pending ? t('common.saving') : t('common.save')}</button>
      </form>
    </Sheet>
  )
}
