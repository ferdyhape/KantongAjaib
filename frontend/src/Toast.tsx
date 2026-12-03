import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

type ToastAction = { label: string; run: () => void }
type ToastInput = { text: string; action?: ToastAction; extra?: ToastAction }

const ToastContext = createContext<(t: ToastInput) => void>(() => {})

export const useToast = () => useContext(ToastContext)

const LIFETIME_MS = 6000

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(ToastInput & { id: number }) | null>(null)
  const show = useCallback((t: ToastInput) => setToast({ ...t, id: Date.now() }), [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), LIFETIME_MS)
    return () => clearTimeout(t)
  }, [toast])

  // Mutasi yang menyertakan meta.success otomatis memunculkan toast saat berhasil.
  const cache = useQueryClient().getMutationCache()
  useEffect(
    () =>
      cache.subscribe((event) => {
        const text = event.mutation?.meta?.success
        if (event.type === 'updated' && event.action.type === 'success' && typeof text === 'string') show({ text })
      }),
    [cache, show],
  )

  const value = useMemo(() => show, [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <div className="toast" role="status" key={toast.id}>
          <span>{toast.text}</span>
          {[toast.extra, toast.action].map((a) => a && (
            <button
              key={a.label}
              type="button"
              className="toast-act"
              onClick={() => {
                a.run()
                setToast(null)
              }}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  )
}
