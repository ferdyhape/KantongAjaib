import { useEffect, useState } from 'react'

const THRESHOLD = 70

/** Tarik ke bawah dari paling atas halaman untuk memuat ulang data. */
export function PullToRefresh({ onRefresh }: { onRefresh: () => Promise<unknown> | unknown }) {
  const [state, setState] = useState<'idle' | 'pull' | 'ready' | 'busy'>('idle')

  useEffect(() => {
    let start = 0
    let dist = 0
    let tracking = false
    const down = (e: TouchEvent) => {
      if (window.scrollY > 0) return
      start = e.touches[0].clientY
      tracking = true
    }
    const move = (e: TouchEvent) => {
      if (!tracking) return
      dist = e.touches[0].clientY - start
      if (dist <= 0) { tracking = false; setState('idle'); return }
      setState(dist >= THRESHOLD ? 'ready' : 'pull')
    }
    const up = async () => {
      if (!tracking) return
      tracking = false
      if (dist >= THRESHOLD) {
        setState('busy')
        try { await onRefresh() } finally { setState('idle') }
      } else {
        setState('idle')
      }
      dist = 0
    }
    window.addEventListener('touchstart', down, { passive: true })
    window.addEventListener('touchmove', move, { passive: true })
    window.addEventListener('touchend', up)
    return () => {
      window.removeEventListener('touchstart', down)
      window.removeEventListener('touchmove', move)
      window.removeEventListener('touchend', up)
    }
  }, [onRefresh])

  const label = state === 'busy' ? 'Memuat ulang...' : state === 'ready' ? 'Lepas untuk memuat ulang' : 'Tarik untuk memuat ulang'
  return (
    <div className="ptr" data-on={state !== 'idle' ? '' : undefined} role="status" aria-live="polite">
      {state !== 'idle' && label}
    </div>
  )
}
