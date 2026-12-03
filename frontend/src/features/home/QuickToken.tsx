import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { createTransaction, previewTransaction, reverseTransaction, type NewTxn, type Need, type Txn } from '@/api/api'
import { useReminderGate } from './ReminderGate'
import { useToast } from '@/components/Toast'
import type { RecordPreset } from '@/features/transactions/RecordSheet'

export const TXN_KEYS = ['pockets', 'needs', 'transactions', 'loans', 'txn-notes', 'bills']

const today = () => new Date().toLocaleDateString('sv-SE')

/** Kebutuhan terakhir dipakai; bila belum pernah, yang pertama (S10). */
export function recentNeed(needs: Need[]): Need | undefined {
  return needs.reduce<Need | undefined>((best, n) => (n.last_used_on && (!best?.last_used_on || n.last_used_on > best.last_used_on) ? n : best), undefined) ?? needs[0]
}

/** Kebutuhan fleksibel yang bisa dicatat satu ketukan, yang sering dipakai di atas (S08). */
export function quickNeeds(needs: Need[]): Need[] {
  return needs
    .filter((n) => n.type === 'flexible' && !n.archived && !n.is_shortfall)
    .map((n, i) => ({ n, i }))
    .sort((a, b) => b.n.uses_60d - a.n.uses_60d || (b.n.last_used_on ?? '').localeCompare(a.n.last_used_on ?? '') || a.i - b.i)
    .map((x) => x.n)
}

export const tokensLeftNote = (t: TFunction, n: Need) => (n.tokens_left === null ? null : t('needs.tokensLeft', { count: n.tokens_left }))

export function QuickTokenButton({ need, run, busy }: { need: Need; run: (n: Need) => void; busy: boolean }) {
  const { t } = useTranslation()
  return (
    <button type="button" className="round small quick-token" aria-busy={busy} disabled={busy} aria-label={t('quick.logOne', { name: need.name })} title={t('quick.logOne', { name: need.name })} onClick={() => run(need)}>
      +1
    </button>
  )
}

/**
 * +1 token satu ketukan (S08). Jumlah 1, dibayar pas, tanggal hari ini. Bila server menghitung
 * ada kekurangan, tidak disimpan: form Catat dibuka agar pemilik menutupnya sendiri.
 */
export function useQuickToken(openRecord: (preset?: RecordPreset) => void): { run: (need: Need) => void; busyId: number | null; gate: ReactNode } {
  const qc = useQueryClient()
  const { t } = useTranslation()
  const toast = useToast()
  const [busyId, setBusyId] = useState<number | null>(null)
  const lastNeed = useRef<Need | null>(null)
  const runRef = useRef<(n: Need) => void>(() => {})
  const refresh = () => TXN_KEYS.forEach((key) => qc.invalidateQueries({ queryKey: [key] }))

  const save = useReminderGate(
    (b: NewTxn, confirm) => createTransaction({ ...b, confirm_bill_reminder: confirm }),
    (tx: Txn) => {
      refresh()
      toast({
        text: t('quick.saved'),
        extra: lastNeed.current ? { label: t('quick.again'), run: () => runRef.current(lastNeed.current as Need) } : undefined,
        action: { label: t('common.undo'), run: () => reverseTransaction(tx.id).then(() => { refresh(); toast({ text: t('quick.reversed') }) }, () => toast({ text: t('quick.reverseFailed') })) },
      })
    },
  )

  useEffect(() => {
    if (save.error) {
      toast({ text: save.error.message || t('quick.failed') })
      save.reset()
    }
  }, [save, toast, t])

  const check = useMutation({
    mutationFn: (need: Need) => {
      const body: NewTxn = { type: 'token', need_id: need.id, tokens: 1, paid: need.token_value, occurred_on: today() }
      return previewTransaction(body).then((data) => ({ need, body, data }))
    },
    onSuccess: ({ need, body, data }) => {
      if (Number(data.shortfall) > 0) openRecord({ needId: need.id })
      else save.mutate(body)
    },
    onError: (err) => toast({ text: err.message || t('quick.failed') }),
  })

  const run = (need: Need) => {
    lastNeed.current = need
    setBusyId(need.id)
    check.mutate(need)
  }
  runRef.current = run

  return {
    run,
    busyId: check.isPending || save.isPending ? busyId : null,
    gate: save.gate,
  }
}

