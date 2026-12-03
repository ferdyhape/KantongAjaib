import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { fetchNotifications, readAllNotifications, readNotification, type Notif } from '@/api/api'
import Icon from '@/components/Icon'
import { EmptyState, ErrorState, PageTitle } from '@/components/ui'
import { NotificationsSkeleton } from '@/components/Skeletons'

const ICONS: Record<string, string> = {
  loan_outstanding: 'loan',
  token_low: 'coin',
  token_depleted: 'coin',
  leftover_accumulating: 'wallet',
  shortfall_pocket_low: 'alert',
  shortfall_pocket_depleted: 'alert',
  leftover_covering_shortfall: 'swap',
  main_balance_low: 'wallet',
  bill_due: 'calendar',
  period_close_due: 'archive',
  allotment_missing: 'doc',
  salary_reminder: 'coin',
}

const dayKey = (d: Date) => d.toDateString()

function dayLabel(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (dayKey(d) === dayKey(now)) return 'Hari ini'
  if (dayKey(d) === dayKey(yesterday)) return 'Kemarin'
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

const clock = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

function groupByDay(items: Notif[]) {
  const groups: { label: string; items: Notif[] }[] = []
  for (const n of items) {
    const label = dayLabel(n.created_at)
    const last = groups[groups.length - 1]
    if (last && last.label === label) last.items.push(n)
    else groups.push({ label, items: [n] })
  }
  return groups
}

export default function NotificationsPage() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const { data, isPending, error, refetch, isRefetching } = useQuery({ queryKey: ['notifications'], queryFn: fetchNotifications })
  const refresh = () => qc.invalidateQueries({ queryKey: ['notifications'] })
  const readAll = useMutation({ mutationFn: readAllNotifications, onSuccess: refresh })
  const readOne = useMutation({ mutationFn: (n: Notif) => readNotification(n.id), onSuccess: refresh })

  if (isPending) return <NotificationsSkeleton />
  if (error) return <ErrorState onRetry={() => refetch()} retrying={isRefetching} />

  const open = (n: Notif) => {
    if (!n.read_at) readOne.mutate(n)
    if (n.link) navigate(n.link)
  }

  return (
    <div className="notif-page">
      <PageTitle title="Notifikasi" hint="Kabar terbaru untukmu" />
      <div className="sec-head">
        <h2>{data.unread > 0 ? `${data.unread} belum dibaca` : 'Semua sudah dibaca'}</h2>
        {data.unread > 0 && (
          <button type="button" className="chip-btn" onClick={() => readAll.mutate()} aria-busy={readAll.isPending} disabled={readAll.isPending}>
            Tandai semua dibaca
          </button>
        )}
      </div>
      {data.items.length === 0 ? (
        <EmptyState icon="bell" title="Belum ada notifikasi" hint="Pengingat jatuh tempo, token menipis, dan Tutup Bulan akan muncul di sini." />
      ) : (
        groupByDay(data.items).map((g) => (
          <section key={g.label} aria-label={g.label} className="notif-day">
            <h3 className="notif-day-label">{g.label}</h3>
            <ul className="notif-list">
              {g.items.map((n) => (
                <li key={n.id}>
                  <button type="button" className={`notif-item${n.read_at ? '' : ' unread'}${n.important ? ' important' : ''}`} onClick={() => open(n)}>
                    <span className="tile-ic sm"><Icon name={ICONS[n.type_key] ?? 'bell'} /></span>
                    <span className="notif-text">
                      <strong>{n.title}</strong>
                      <span>{n.body}</span>
                    </span>
                    <span className="notif-side">
                      <time dateTime={n.created_at}>{clock(n.created_at)}</time>
                      {!n.read_at && <span className="notif-dot" aria-label="Belum dibaca" />}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}
