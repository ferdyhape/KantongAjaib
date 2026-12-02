import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { fetchNotifications, readAllNotifications, readNotification, type Notif } from './api'
import Icon from './Icon'
import { EmptyState, ErrorState } from './ui'
import { NotifSkeleton } from './Skeletons'

const when = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export default function NotifikasiPage() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const { data, isPending, error, refetch, isRefetching } = useQuery({ queryKey: ['notifications'], queryFn: fetchNotifications })
  const refresh = () => qc.invalidateQueries({ queryKey: ['notifications'] })
  const readAll = useMutation({ mutationFn: readAllNotifications, onSuccess: refresh })
  const readOne = useMutation({ mutationFn: (n: Notif) => readNotification(n.id), onSuccess: refresh })

  if (isPending) return <NotifSkeleton />
  if (error) return <ErrorState onRetry={() => refetch()} retrying={isRefetching} />

  const open = (n: Notif) => {
    if (!n.read_at) readOne.mutate(n)
    if (n.link) navigate(n.link)
  }

  return (
    <>
      <h1 className="sr-only">Notifikasi</h1>
      <section aria-labelledby="h-notif" className="hari">
        <div className="sec-head">
          <h2 id="h-notif">Notifikasi{data.unread > 0 ? ` · ${data.unread} baru` : ''}</h2>
          {data.unread > 0 && (
            <button type="button" className="chip-btn" onClick={() => readAll.mutate()} disabled={readAll.isPending}>
              Tandai semua dibaca
            </button>
          )}
        </div>
        {data.items.length === 0 ? (
          <EmptyState icon="bell" title="Belum ada notifikasi" hint="Pengingat jatuh tempo, token menipis, dan Tutup Bulan akan muncul di sini." />
        ) : (
          <ul className="rows">
            {data.items.map((n) => (
              <li key={n.id}>
                <button type="button" className={`link-row notif${n.read_at ? '' : ' unread'}`} onClick={() => open(n)}>
                  <span className="tile-ic sm"><Icon name="bell" /></span>
                  <span className="row-main">
                    <strong>{n.title}</strong>
                    <small>{n.body}</small>
                    <small className="notif-time">{when(n.created_at)}</small>
                  </span>
                  {!n.read_at && <span className="notif-dot" aria-label="Belum dibaca" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
