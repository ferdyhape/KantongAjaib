import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import {
  addAllotmentItem,
  approveAllotment,
  ApiError,
  createAllotment,
  fetchLoans,
  discardAllotment,
  fetchAllotment,
  fetchNeeds,
  fetchPockets,
  removeAllotmentItem,
  saveAllotmentTemplate,
  updateAllotmentItem,
  type Allotment,
  type AllotmentItem,
  type AllotmentState,
  type FreqBody,
} from '@/api/api'
import { Link } from 'react-router-dom'
import Icon from '@/components/Icon'
import { useReminderGate } from '@/features/home/ReminderGate'
import TokenCalc from '@/features/needs/TokenCalc'
import { noFreq } from '@/features/needs/FreqInfo'
import { Amt, Chip, EmptyState, ErrorState, PageTitle, Segmented, SelectField, Sheet, Stepper, TextField } from '@/components/ui'
import { useTranslation } from 'react-i18next'
import { monthYear as periodLabel } from '@/lib/format'
import { rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'
import { AllotmentSkeleton } from '@/components/Skeletons'

function messageOf(error: unknown) {
  if (!(error instanceof ApiError)) return error instanceof Error ? error.message : null
  const first = Object.values(error.errors ?? {})[0]
  return first?.[0] ?? error.message
}

/** Every allotment change returns the latest state; store it in the cache and refresh the pocket balances. */
function useAllotmentMutation<V>(fn: (v: V, confirm: boolean) => Promise<AllotmentState>, success: string, onDone?: () => void) {
  const qc = useQueryClient()
  return useReminderGate(
    fn,
    (state) => {
      qc.setQueryData(['allotment'], state)
      qc.invalidateQueries({ queryKey: ['pockets'] })
      onDone?.()
    },
    success,
  )
}

function AddItemForm({ allotment, onDone }: { allotment: Allotment; onDone: () => void }) {
  const { t } = useTranslation()
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const [kind, setKind] = useState<'token' | 'savings'>('token')
  const [pick, setPick] = useState('')
  const [tokens, setTokens] = useState('')
  const [freq, setFreq] = useState<FreqBody>(noFreq)
  const [amount, setAmount] = useState('')

  const usedNeeds = new Set(allotment.items.map((i) => i.need_id))
  const usedPockets = new Set(allotment.items.map((i) => i.pocket_id))
  const needOptions = (needs.data ?? []).filter((n) => !n.archived && !usedNeeds.has(n.id))
  const pocketOptions = (pockets.data ?? []).filter((p) => p.kind === 'savings' && !p.archived && !usedPockets.has(p.id))
  const options = kind === 'token' ? needOptions : pocketOptions
  const chosen = options.some((o) => String(o.id) === pick) ? pick : String(options[0]?.id ?? '')

  const add = useAllotmentMutation(
    (_: void, confirm) =>
      addAllotmentItem(allotment.id, {
        ...(kind === 'token' ? { need_id: Number(chosen), tokens: Number(tokens), ...freq } : { pocket_id: Number(chosen), amount }),
        confirm_bill_reminder: confirm,
      }),
    t('allotment.itemAdded'),
    onDone,
  )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    add.mutate(undefined)
  }

  return (
    <form className="sheet-form" onSubmit={submit}>
      <Segmented
        label={t('allotment.itemKind')}
        value={kind}
        options={[
          { id: 'token', label: t('allotment.need') },
          { id: 'savings', label: t('allotment.savings') },
        ]}
        onChange={setKind}
      />
      {options.length === 0 ? (
        <p className="hint">{kind === 'token' ? t('allotment.allNeedsUsed') : t('allotment.noSavingsLeft')}</p>
      ) : (
        <SelectField label={kind === 'token' ? t('allotment.need') : t('allotment.fraction')} value={chosen} onChange={(e) => setPick(e.target.value)}>
          {options.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </SelectField>
      )}
      {kind === 'token' ? (
        <>
          <Stepper label={t('allotment.tokenCount')} min={1} max={999} value={tokens} onChange={setTokens} />
          <TokenCalc period={allotment.period} tokenValue={Number(needOptions.find((n) => String(n.id) === chosen)?.token_value ?? 0)} freq={freq} onUse={(n, f) => { setTokens(String(n)); setFreq(f) }} />
        </>
      ) : (
        <TextField label={t('allotment.amount')} prefix="Rp" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} required />
      )}
      {add.error && <p className="error" role="alert">{messageOf(add.error)}</p>}
      {add.gate}
      <button className="btn wide" type="submit" aria-busy={add.isPending} disabled={add.isPending || options.length === 0}>{t('allotment.add')}</button>
    </form>
  )
}

function EditItemForm({ allotment, item, onDone }: { allotment: Allotment; item: AllotmentItem; onDone: () => void }) {
  const { t } = useTranslation()
  const isToken = item.kind === 'token'
  const approved = allotment.status === 'approved'
  const [tokens, setTokens] = useState(String(item.tokens ?? ''))
  const [amount, setAmount] = useState(String(Number(item.amount)))
  const [freq, setFreq] = useState<FreqBody>({ freq_times: item.freq_times ?? null, freq_every: item.freq_every ?? null, freq_unit: item.freq_unit ?? null })

  const save = useAllotmentMutation(
    (_: void, confirm) =>
      updateAllotmentItem(allotment.id, item.id, { ...(isToken ? { tokens: Number(tokens), ...freq } : { amount }), confirm_bill_reminder: confirm }),
    t('allotment.itemSaved'),
    onDone,
  )
  const remove = useAllotmentMutation(() => removeAllotmentItem(allotment.id, item.id), t('allotment.itemRemoved'), onDone)
  const canRemove = !approved || (isToken && (item.reducible ?? 0) >= (item.tokens ?? 0))
  const error = messageOf(save.error) ?? messageOf(remove.error)

  return (
    <form
      className="sheet-form"
      onSubmit={(e) => {
        e.preventDefault()
        save.mutate(undefined)
      }}
    >
      {isToken ? (
        <>
          <Stepper
            label={t('allotment.tokenCountOf', { name: item.name })}
            min={approved ? Math.max(0, (item.tokens ?? 0) - (item.reducible ?? 0)) : 1}
            max={999}
            value={tokens}
            onChange={setTokens}
            hint={approved ? t('allotment.tokenHintReducible', { value: rp(item.token_value ?? 0), count: item.reducible ?? 0 }) : t('needs.detail.tokenIs', { value: rp(item.token_value ?? 0) })}
          />
          <TokenCalc period={allotment.period} tokenValue={Number(item.token_value ?? 0)} freq={freq} onUse={(n, f) => { setTokens(String(n)); setFreq(f) }} />
        </>
      ) : (
        <TextField
          label={t('allotment.amountOf', { name: item.name })}
          prefix="Rp"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          hint={approved ? t('allotment.onlyIncrease') : undefined}
        />
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn wide" type="submit" aria-busy={save.isPending} disabled={save.isPending}>{t('common.save')}</button>
      {canRemove ? (
        <button className="btn wide soft" type="button" aria-busy={remove.isPending} disabled={remove.isPending} onClick={() => remove.mutate(undefined)}>
          {approved ? t('allotment.returnAll') : t('allotment.discardItem')}
        </button>
      ) : (
        <p className="hint">{isToken ? t('allotment.cannotRemoveToken') : t('allotment.cannotRemoveSavings')}</p>
      )}
      {save.gate}
    </form>
  )
}

function StartCard({ state }: { state: AllotmentState }) {
  const { t } = useTranslation()
  const loans = useQuery({ queryKey: ['loans'], queryFn: fetchLoans })
  const start = useAllotmentMutation(createAllotment, t('allotment.started'))
  const options = [
    ...(state.can_copy ? [{ id: 'copy' as const, title: t('allotment.copyPrev'), note: t('allotment.copyFrom', { period: periodLabel(state.previous_period ?? state.period) }), icon: 'copy' as const }] : []),
    ...(state.has_template ? [{ id: 'template' as const, title: t('allotment.useTemplate'), note: t('allotment.templateNote'), icon: 'doc' as const }] : []),
    { id: 'blank' as const, title: t('allotment.startBlank'), note: t('allotment.blankNote'), icon: 'plus' as const },
  ]

  return (
    <section aria-labelledby="h-start" className="section-group">
      <div className="sec-head"><h2 id="h-start">{t('allotment.createFor', { period: periodLabel(state.period) })}</h2></div>
      {loans.data && Number(loans.data.total_owed) > 0 && (
        <Link to="/savings?repay=1" className="link-row" role="status">
          <span className="tile-ic sm"><Icon name="bag" /></span>
          <span className="row-main">
            <strong>{t('allotment.loanBanner', { total: rp(loans.data.total_owed) })}</strong>
            <small>{t('allotment.loanHint')}</small>
          </span>
          <Icon name="chev" />
        </Link>
      )}
      <ul className="rows">
        {options.map((o, i) => (
          <li key={o.id} className="row" style={tone(categoryPalette[i % categoryPalette.length])}>
            <span className="tile-ic"><Icon name={o.icon} /></span>
            <button type="button" className="row-main row-btn" aria-busy={start.isPending} disabled={start.isPending} onClick={() => start.mutate(o.id)}>
              <strong>{o.title}</strong>
              <small>{o.note}</small>
            </button>
            <Icon name="chev" />
          </li>
        ))}
      </ul>
      {start.error && <p className="error" role="alert">{messageOf(start.error)}</p>}
    </section>
  )
}

export default function AllotmentPage() {
  const { t } = useTranslation()
  const query = useQuery({ queryKey: ['allotment'], queryFn: fetchAllotment })
  const [dialog, setDialog] = useState<{ kind: 'add' } | { kind: 'edit'; id: number } | null>(null)
  const close = () => setDialog(null)

  const approve = useAllotmentMutation((id: number, confirm) =>   approveAllotment(id, { confirm_bill_reminder: confirm }), t('allotment.approved'))
    const discard = useAllotmentMutation((id: number) => discardAllotment(id), t('allotment.draftDiscarded'))
    const template = useAllotmentMutation((id: number) => saveAllotmentTemplate(id), t('allotment.templateSavedToast'))
  const [note, setNote] = useState<string | null>(null)

  const state = query.data
  if (!state) {
    return (
      <>
        <PageTitle title={t('nav.allotment')} hint={t('allotment.hint')} />
        {query.isError ? <ErrorState onRetry={() => query.refetch()} retrying={query.isFetching} /> : <AllotmentSkeleton />}
      </>
    )
  }

  const a = state.allotment
  const draft = a?.status === 'draft'
  const error = messageOf(approve.error) ?? messageOf(discard.error) ?? messageOf(template.error)
  const editing = a && dialog?.kind === 'edit' ? a.items.find((i) => i.id === dialog.id) : undefined

  return (
    <>
      <PageTitle title={t('nav.allotment')} hint={t('allotment.hint')} />
      <section className="balance" aria-label={t('allotment.summary')}>
        <div>
          <p className="lbl">{t('allotment.titleFor', { period: periodLabel(state.period) })} {a && <Chip tone={draft ? 'warn' : 'accent'}>{draft ? t('allotment.draft') : t('allotment.approvedChip')}</Chip>}</p>
          <p className="amt">{rp(a?.total ?? 0)}</p>
        </div>
        <p className="lbl">{t('allotment.mainBalance')} <Amt v={state.main_balance} /></p>
      </section>

      {state.blocked_by && draft && (
        <p className="hint" role="status">{t('allotment.blocked', { period: periodLabel(state.blocked_by) })}</p>
      )}

      {!a ? (
        <StartCard state={state} />
      ) : (
        <>
          <section aria-labelledby="h-items" className="section-group">
            <div className="sec-head"><h2 id="h-items">{t('allotment.items')}</h2></div>
            {a.items.length === 0 ? (
                          <EmptyState icon="wallet" title={t('allotment.emptyTitle')} hint={t('allotment.emptyHint')}>
                            <button type="button" className="btn" onClick={() => setDialog({ kind: 'add' })}>{t('allotment.addItem')}</button>
              </EmptyState>
            ) : (
              <ul className="rows">
                {a.items.map((i, n) => (
                  <li key={i.id} className="row" style={tone(categoryPalette[n % categoryPalette.length])}>
                    <span className="tile-ic"><Icon name={i.kind === 'token' ? 'tag' : 'bag'} /></span>
                    <button type="button" className="row-main row-btn" onClick={() => setDialog({ kind: 'edit', id: i.id })} aria-label={t('allotment.editNamed', { name: i.name })}>
                                          <strong>{i.name} {i.inactive && <Chip tone="bad">{t('allotment.inactive')}</Chip>}</strong>
                                          {i.kind === 'token' && <small>{t('allotment.tokenTimes', { count: i.tokens ?? 0, value: rp(i.token_value ?? 0) })}</small>}
                    </button>
                    <b className="row-amt">{rp(i.amount)}</b>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="stack-actions">
            {error && <p className="error" role="alert">{error}</p>}
            {note && <p className="hint" role="status">{note}</p>}
            {draft && (
              <button type="button" className="btn wide" aria-busy={approve.isPending} disabled={approve.isPending || a.items.length === 0} onClick={() => approve.mutate(a.id)}>
                {t('allotment.approve')}
              </button>
            )}
            <button
              type="button"
              className="btn wide soft"
              aria-busy={template.isPending} disabled={template.isPending || a.items.length === 0}
              onClick={() => template.mutate(a.id, { onSuccess: () => setNote(t('allotment.templateSaved')) })}
            >
                            {t('allotment.saveTemplate')}
            </button>
            {draft && (
              <button type="button" className="btn wide soft" aria-busy={discard.isPending} disabled={discard.isPending} onClick={() => discard.mutate(a.id, { onSuccess: () => setNote(null) })}>
                {t('allotment.discardDraft')}
              </button>
            )}
          </div>

          <div className="float-add">
            <button type="button" className="round add ext" onClick={() => setDialog({ kind: 'add' })} aria-label={t('allotment.addItem')} title={t('allotment.addItem')}>
                          <Icon name="plus" />{t('allotment.itemShort')}
            </button>
          </div>
        </>
      )}

      {a && dialog?.kind === 'add' && (
        <Sheet title={t('allotment.addSheet')} onClose={close}>
          <AddItemForm allotment={a} onDone={close} />
        </Sheet>
      )}
      {a && editing && (
        <Sheet title={editing.name} onClose={close}>
          <EditItemForm allotment={a} item={editing} onDone={close} />
        </Sheet>
      )}
      {approve.gate}
    </>
  )
}
