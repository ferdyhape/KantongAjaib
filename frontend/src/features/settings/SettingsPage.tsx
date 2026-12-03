import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { ApiError, fetchSettings, saveSettings, type Locale, type Settings, type User } from '@/api/api'
import Icon, { type IconName } from '@/components/Icon'
import { LOCALE_CHOICES } from '@/components/LanguageSwitch'
import { DayGrid, ErrorState, Group, HourPicker, PageTitle, Segmented, Sheet, TextField, TimezonePicker } from '@/components/ui'
import { setLocale, useLocale } from '@/i18n'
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
  locale: s.locale ?? '',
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
    ...(f.locale && { locale: f.locale as Locale }),
  }
}

type FieldDef = { name: keyof Settings; type?: 'day28' | 'day31' | 'hour' | 'money' | 'timezone' | 'email'; icon: IconName; show: (v: string, t: TFunction) => string }

const asMoney = (v: string) => rp(v)
const dayText = (v: string, t: TFunction) => t('settings.dayText', { day: v })
const hourText = (v: string, t: TFunction) => t('settings.hourText', { time: `${v.padStart(2, '0')}:00` })
const plain = (v: string) => v

// The label and hint of each field are in the catalog: settings.fields.<name>.label / .hint.
const groups: { id: string; icon: IconName; fields: FieldDef[] }[] = [
  {
    id: 'period',
    icon: 'calendar',
    fields: [
      { name: 'period_start_day', icon: 'calendar', show: dayText, type: 'day28' },
      { name: 'timezone', icon: 'globe', show: plain, type: 'timezone' },
    ],
  },
  {
    id: 'salary',
    icon: 'wallet',
    fields: [
      { name: 'salary_day', icon: 'calendar', show: dayText, type: 'day31' },
      { name: 'salary_estimate', icon: 'wallet', show: asMoney, type: 'money' },
    ],
  },
  {
    id: 'email',
    icon: 'bell',
    fields: [
      { name: 'notification_email', icon: 'mail', show: plain, type: 'email' },
      { name: 'default_send_hour', icon: 'clock', show: hourText, type: 'hour' },
      { name: 'leftover_threshold', icon: 'coin', show: asMoney, type: 'money' },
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
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const me = queryClient.getQueryData<User | null>(['me'])
  const canBackup = me?.permissions ? me.permissions.includes('backup.export') : me?.can_backup === true
  const [editing, setEditing] = useState<FieldDef | null>(null)
  const [draft, setDraft] = useState('')

  const mutation = useMutation({
    meta: { success: t('settings.saved') },
    mutationFn: (f: Form) => saveSettings(toSettings(f)),
    onSuccess: (saved) => {
      queryClient.setQueryData(['settings'], saved)
      setEditing(null)
    },
  })

  const current = toForm(initial)
  const locale = useLocale()
  const languageMutation = useMutation({
    mutationFn: (code: Locale) => saveSettings({ ...toSettings(current), locale: code }),
    onSuccess: (saved, code) => {
      queryClient.setQueryData(['settings'], saved)
      queryClient.setQueryData<User | null>(['me'], (u) => (u ? { ...u, locale: code } : u))
    },
  })
  // The language changes instantly on screen; saving to the account follows through the API.
  function pickLocale(code: Locale) {
    void setLocale(code)
    languageMutation.mutate(code)
  }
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
    const common = { label: t(`settings.fields.${editing.name}.label`), hint: t(`settings.fields.${editing.name}.hint`), error: errors[editing.name]?.[0] }
    switch (editing.type) {
      case 'day28':
        return <DayGrid {...common} value={draft} max={28} onChange={setDraft} />
      case 'day31':
        return <DayGrid {...common} value={draft} max={31} onChange={setDraft} />
      case 'hour':
        return <HourPicker {...common} value={draft} defaultLabel={t('settings.defaultHour')} onChange={setDraft} />
      case 'timezone':
        return <TimezonePicker {...common} value={draft} onChange={setDraft} />
      case 'money':
        return <TextField {...common} prefix="Rp" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
      case 'email':
        return (
          <>
            <TextField {...common} type="email" autoComplete="email" enterKeyHint="done" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
            {me?.email && draft !== me.email && (
              <div className="quick-amt"><button type="button" className="chip-btn" onClick={() => setDraft(me.email)}>{t('settings.useAccountEmail')}</button></div>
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
      <PageTitle title={t('nav.settings')} hint={t('settings.hint')} />
      {unset > 0 && (
        <p className="hint onboard" role="note">
          <Icon name="alert" /> {t('settings.completeSetup', { count: unset })}
        </p>
      )}
      {groups.map((g) => (
        <Group key={g.id} title={t(`settings.groups.${g.id}`)} list>
          {g.fields.map((f) => (
            <button key={f.name} type="button" className="link-row" onClick={() => open(f)}>
              <span className="tile-ic sm"><Icon name={f.icon} /></span>
              <span className="row-main">
                <strong>{t(`settings.fields.${f.name}.label`)}</strong>
                <small>{current[f.name] === '' ? t('settings.notSet') : f.show(current[f.name], t)}</small>
              </span>
              <Icon name="chev" />
            </button>
          ))}
        </Group>
      ))}
      <Group title={t('settings.language.title')} note={t('settings.language.note')}>
        <Segmented<Locale> label={t('settings.language.label')} value={locale as Locale} onChange={pickLocale} options={LOCALE_CHOICES.map((id) => ({ id, label: t(`settings.language.${id}`) }))} />
      </Group>
      <Group title={t('settings.notifTypes')} list note={t('settings.notifTypesNote')}>
        <Link to="/settings/notifications" className="link-row">
          <span className="tile-ic sm"><Icon name="bell" /></span>
          <span className="row-main">
            <strong>{t('settings.notifChannels')}</strong>
          </span>
          <Icon name="chev" />
        </Link>
      </Group>
      <Group title={t('settings.master')} list note={t('settings.masterNote')}>
        <Link to="/needs" className="link-row">
          <span className="tile-ic sm"><Icon name="tag" /></span>
          <span className="row-main">
            <strong>{t('nav.needs')}</strong>
          </span>
          <Icon name="chev" />
        </Link>
      </Group>
      {canBackup && (
      <Group title={t('settings.backup')} list note={t('settings.backupNote')}>
        <a className="link-row" href="/api/backup/sql" download>
          <span className="tile-ic sm"><Icon name="download" /></span>
          <span className="row-main">
            <strong>{t('settings.backupSql')}</strong>
          </span>
          <Icon name="chev" />
        </a>
        <a className="link-row" href="/api/backup/csv" download>
          <span className="tile-ic sm"><Icon name="download" /></span>
          <span className="row-main">
            <strong>{t('settings.backupCsv')}</strong>
          </span>
          <Icon name="chev" />
        </a>
      </Group>
      )}
      {editing && (
        <Sheet title={t(`settings.fields.${editing.name}.label`)} onClose={() => setEditing(null)}>
          <form className="sheet-form" onSubmit={submit}>
            {renderEditor()}
            {mutation.error && !Object.keys(errors).length && <p className="error" role="alert">{mutation.error.message}</p>}
            <button className="btn wide" type="submit" aria-busy={mutation.isPending} disabled={mutation.isPending}>
              {mutation.isPending ? t('common.saving') : t('common.save')}
            </button>
          </form>
        </Sheet>
      )}
    </>
  )
}
