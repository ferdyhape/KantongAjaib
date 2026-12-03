import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { onSystemEvent } from './events'

const NOTICE_MS = 6000

/** One listener at the top of the app: expired session, offline banner, and error toasts from the API layer. */
export default function SystemListener() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
  const [notice, setNotice] = useState<{ id: number; message: string } | null>(null)

  useEffect(() => {
    const show = (message: string) => setNotice({ id: Date.now(), message })
    const off = onSystemEvent((e) => {
      if (e.type === 'offline') setOffline(true)
      else if (e.type === 'online') setOffline(false)
      else if (e.type === 'notice') show(e.message)
      else {
        // 401: the session is cleared; the address stays, so after login the user returns to the intended page.
        queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' })
        queryClient.setQueryData(['me'], null)
        show(t('system.sessionExpired'))
      }
    })
    const goOnline = () => setOffline(false)
    const goOffline = () => setOffline(true)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      off()
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [queryClient, t])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), NOTICE_MS)
    return () => clearTimeout(timer)
  }, [notice])

  return (
    <>
      {offline && <div className="offline-banner" role="status">{t('system.offline.banner')}</div>}
      {notice && <div className="toast" role="alert" key={notice.id}><span>{notice.message}</span></div>}
    </>
  )
}
