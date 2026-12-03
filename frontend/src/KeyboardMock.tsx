import { useEffect, useState } from 'react'

// Mockup keyboard Android untuk pengembangan. Aktif hanya di build dev dan bila alamat memuat ?kb=1
// (disimpan di sessionStorage selama tab terbuka; ?kb=0 mematikannya). Tidak pernah ikut ke produksi.
const STORE = 'kb-mock'
export const MOCK_EVENT = 'kb-mock-change'

export function mockKeyboardEnabled(): boolean {
  if (!import.meta.env.DEV) return false
  const q = new URLSearchParams(window.location.search).get('kb')
  if (q === '1') sessionStorage.setItem(STORE, '1')
  if (q === '0') sessionStorage.removeItem(STORE)
  return sessionStorage.getItem(STORE) === '1'
}

let mockHeight = 0
export const currentMockHeight = () => mockHeight

const TEXT_TYPES = new Set(['text', 'search', 'email', 'password', 'tel', 'url', 'number', ''])
const isTextField = (el: EventTarget | null): el is HTMLElement => {
  if (!(el instanceof HTMLElement)) return false
  if (el instanceof HTMLTextAreaElement) return true
  return el instanceof HTMLInputElement && TEXT_TYPES.has(el.type)
}

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']

export default function KeyboardMock() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    let t: number | undefined
    const on = (e: FocusEvent) => { window.clearTimeout(t); if (isTextField(e.target)) setOpen(true) }
    const tap = (e: Event) => { if (isTextField(e.target)) setOpen(true) }
    const off = () => { t = window.setTimeout(() => { if (!isTextField(document.activeElement)) setOpen(false) }, 80) }
    document.addEventListener('focusin', on)
    document.addEventListener('click', tap, true)
    document.addEventListener('focusout', off)
    return () => { document.removeEventListener('focusin', on); document.removeEventListener('click', tap, true); document.removeEventListener('focusout', off); window.clearTimeout(t) }
  }, [])
  useEffect(() => {
    mockHeight = open ? Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb-mock-h')) || 0 : 0
    window.dispatchEvent(new Event(MOCK_EVENT))
    return () => { mockHeight = 0; window.dispatchEvent(new Event(MOCK_EVENT)) }
  }, [open])
  if (!open) return null
  return (
    <div className="kb-mock" aria-hidden="true" onMouseDown={(e) => e.preventDefault()} onTouchStart={(e) => e.preventDefault()}>
      <div className="kb-mock-bar"><span>Mockup keyboard (?kb=0 untuk mematikan)</span><button type="button" className="kb-mock-hide" onClick={() => setOpen(false)}>Sembunyikan</button></div>
      {ROWS.map((r) => (
        <div key={r} className="kb-mock-row">{[...r].map((k) => <kbd key={k}>{k}</kbd>)}</div>
      ))}
      <div className="kb-mock-row"><kbd className="wide">?123</kbd><kbd className="space">spasi</kbd><kbd className="wide">Selesai</kbd></div>
    </div>
  )
}
