import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { fetchPockets } from '@/api/api'
import Icon from '@/components/Icon'
import { PocketLogSection } from '@/features/log/LogList'
import { Chip, EmptyState, ErrorState, PageTitle, Sheet } from '@/components/ui'
import { rp } from '@/lib/money'
import { PocketDetailSkeleton } from '@/components/Skeletons'
import { SavingForm, TransferForm } from './SavingsPage'

export default function PocketDetailPage() {
  const { t } = useTranslation()
  const id = Number(useParams().id)
  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const [dialog, setDialog] = useState<'edit' | 'transfer' | null>(null)

  if (pockets.isPending) return <PocketDetailSkeleton />
  if (pockets.isError) return <ErrorState onRetry={() => pockets.refetch()} retrying={pockets.isFetching} />
  const p = pockets.data?.find((x) => x.id === id && x.kind === 'savings')
  if (!p) {
    return (
      <EmptyState icon="bag" title={t('pockets.detail.notFoundTitle')} hint={t('pockets.detail.notFoundHint')}>
        <Link to="/savings" className="btn soft">{t('pockets.detail.backToSavings')}<Icon name="chev" /></Link>
      </EmptyState>
    )
  }

  const target = p.target ? Number(p.target) : 0
  const pct = target > 0 ? Math.min(100, Math.max(0, (Number(p.balance) / target) * 100)) : 0
  const close = () => setDialog(null)

  return (
    <>
      <PageTitle title={p.name} />
      <section className="balance" aria-label={p.name}>
        <div>
          <p className="lbl">{p.name}</p>
          <p className="amt">{rp(p.balance)}</p>
          <p className="hint">
            {target > 0 ? t('pockets.detail.ofTarget', { percent: Math.round(pct), target: rp(target) }) : t('pockets.detail.noTarget')}
          </p>
          {p.is_default_loan && <p className="hint"><Chip tone="accent">{t('pockets.detail.defaultLoan')}</Chip></p>}
        </div>
        <div className="acts">
          {!p.archived && <button type="button" className="act" onClick={() => setDialog('transfer')}><i><Icon name="swap" /></i>{t('home.move')}</button>}
          <button type="button" className="act" onClick={() => setDialog('edit')}><i><Icon name="gear" /></i>{t('pockets.detail.edit')}</button>
        </div>
      </section>

      <PocketLogSection pocketId={id} limit={4} />

      {dialog === 'edit' && <Sheet title={t('pockets.detail.editSheet')} onClose={close}><SavingForm saving={p} onDone={close} /></Sheet>}
      {dialog === 'transfer' && <Sheet title={t('pockets.detail.transferSheet')} onClose={close}><TransferForm pockets={pockets.data ?? []} from={p.id} onDone={close} /></Sheet>}
    </>
  )
}
