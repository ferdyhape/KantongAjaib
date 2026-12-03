import { useMutation } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { ApiError, type Reminder } from '@/api/api'
import { Sheet } from '@/components/ui'
import { rp } from '@/lib/money'
import Icon from '@/components/Icon'
import { categoryPalette, tone } from '@/lib/theme'

const dayLabel = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

function ReminderSheet({ reminder, busy, onGo, onCancel }: { reminder: Reminder; busy: boolean; onGo: () => void; onCancel: () => void }) {
  return (
    <Sheet title="Ingat tagihanmu" onClose={onCancel}>
      <div className="sheet-form">
        <p className="hint">Tindakan ini membuat saldo Dompet Utama lebih kecil dari dana tagihan.</p>
        <dl className="detail">
          <dt>Dana tagihan</dt>
          <dd>{rp(reminder.fund)}</dd>
          <dt>Saldo sekarang</dt>
          <dd>{rp(reminder.balance)}</dd>
          <dt>Saldo sesudahnya</dt>
          <dd>{rp(reminder.after)}</dd>
        </dl>
        <ul className="rows">
          {reminder.bills.map((b) => (
            <li key={b.need_id} className="row" style={tone(categoryPalette[2])}>
              <span className="tile-ic"><Icon name="calendar" /></span>
              <span className="row-main">
                <strong>{b.name}</strong>
              </span>
              <span className="row-val">{dayLabel(b.due_on)}</span>
              {b.estimate && <b className="row-amt">{rp(b.estimate)}</b>}
            </li>
          ))}
        </ul>
        <button type="button" className="btn wide" aria-busy={busy} disabled={busy} onClick={onGo}>Lanjutkan</button>
        <button type="button" className="btn wide soft" onClick={onCancel}>Ubah tindakan</button>
      </div>
    </Sheet>
  )
}

/** Menjalankan tindakan; bila server minta konfirmasi reminder tagihan (409), tampilkan dialog lalu ulangi dengan konfirmasi. */
export function useReminderGate<V, R>(run: (v: V, confirm: boolean) => Promise<R>, onSuccess: (data: R) => void, success?: string) {
  const [held, setHeld] = useState<{ v: V; reminder: Reminder } | null>(null)
  const m = useMutation({
    meta: { success },
    mutationFn: ({ v, confirm }: { v: V; confirm: boolean }) => run(v, confirm),
    onSuccess: (data) => {
      setHeld(null)
      onSuccess(data)
    },
    onError: (err, vars) => {
      if (err instanceof ApiError && err.status === 409 && err.reminder) setHeld({ v: vars.v, reminder: err.reminder })
    },
  })

  const held409 = m.error instanceof ApiError && m.error.reminder
  const gate: ReactNode = held && (
    <ReminderSheet
      reminder={held.reminder}
      busy={m.isPending}
      onGo={() => m.mutate({ v: held.v, confirm: true })}
      onCancel={() => {
        setHeld(null)
        m.reset()
      }}
    />
  )

  return {
    mutate: (v: V, opts?: { onSuccess?: () => void }) => m.mutate({ v, confirm: false }, opts && { onSuccess: opts.onSuccess }),
    isPending: m.isPending,
    reset: m.reset,
    error: held409 ? null : m.error,
    gate,
  }
}
