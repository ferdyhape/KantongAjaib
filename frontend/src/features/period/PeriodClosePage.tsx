import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError, closePeriod, fetchClosingPreview } from '@/api/api'
import Icon from '@/components/Icon'
import PeriodSummary, { BalanceRows } from './PeriodSummary'
import { Amt, EmptyState, ErrorState, PageTitle, Switch, TextField } from '@/components/ui'
import { periodLabel, rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'
import { PeriodCloseSkeleton } from '@/components/Skeletons'

const dayLabel = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

export default function PeriodClosePage() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const query = useQuery({ queryKey: ['closing-preview'], queryFn: fetchClosingPreview })
  const [split, setSplit] = useState<Record<number, string>>({})
  const [accept, setAccept] = useState(false)

  const done = useMutation({
    meta: { success: 'Periode ditutup' },
    mutationFn: closePeriod,
    onSuccess: () => {
      qc.invalidateQueries()
      navigate('/period-history')
    },
  })

  const p = query.data
  if (!p) {
    return (
      <>
        <PageTitle title="Tutup Bulan" hint="Tutup periode dan rapikan saldo" />
        {query.isError ? <ErrorState onRetry={() => query.refetch()} retrying={query.isFetching} /> : <PeriodCloseSkeleton />}
      </>
    )
  }
  if (!p.target) {
    return (
      <>
        <PageTitle title="Tutup Bulan" hint="Tutup periode dan rapikan saldo" />
        <EmptyState icon="lock" title="Tidak ada periode yang perlu ditutup">
          <Link to="/period-history" className="btn soft">Lihat riwayat periode<Icon name="chev" /></Link>
        </EmptyState>
      </>
    )
  }

  const unpaid = p.unpaid_token_bills ?? []
  const splittable = Number(p.main?.splittable ?? 0)
  const chosen = Object.values(split).reduce((t, v) => t + (Number(v) || 0), 0)
  const over = chosen > splittable + 0.005
  const blocked = !p.target.closable || over || (unpaid.length > 0 && !accept)
  const errors = done.error instanceof ApiError ? done.error.errors : {}

  return (
    <>
      <PageTitle title="Tutup Bulan" hint="Tutup periode dan rapikan saldo" />
      {p.summary && <PeriodSummary s={p.summary} balanceHref="/period-close/balance" />}

      <section aria-labelledby="h-leftover" className="section-group">
        <div className="sec-head"><h2 id="h-leftover">Sisa yang akan dipindah ke Kantong Sisa</h2></div>
        {p.leftover && p.leftover.length > 0 ? (
          <ul className="rows">
            {p.leftover.map((l) => (
              <li key={l.pocket_id} className="row" style={tone(categoryPalette[0])}>
                <span className="tile-ic"><Icon name="restore" /></span>
                <span className="row-main"><strong>{l.name}</strong></span>
                <b className="row-amt">{rp(l.amount)}</b>
              </li>
            ))}
          </ul>
        ) : (
          <p className="hint">Tidak ada sisa token atau Tekor.</p>
        )}
      </section>

      {unpaid.length > 0 && (
        <section aria-labelledby="h-unpaid" className="section-group">
          <div className="sec-head"><h2 id="h-unpaid">Tagihan token belum dibayar</h2></div>
          <ul className="rows">
            {unpaid.map((b) => (
              <li key={b.need_id} className="row" style={tone(categoryPalette[2])}>
                <span className="tile-ic"><Icon name="calendar" /></span>
                <span className="row-main"><strong>{b.name}</strong></span>
                <span className="row-val">{dayLabel(b.due_on)}</span>
              </li>
            ))}
          </ul>
          <p className="hint"><Link to="/bills">Bayar dulu</Link>, atau lanjutkan dan token-nya ikut dikonversi.</p>
          <Switch label="Lanjutkan konversi tanpa membayar" checked={accept} onChange={setAccept} />
        </section>
      )}

      <section aria-labelledby="h-main" className="section-group">
        <div className="sec-head"><h2 id="h-main">Sisa Dompet Utama</h2></div>
        <p className="hint">
          Bisa dibagi {rp(splittable)} (tidak termasuk pemasukan bertanggal periode baru). Bagian yang tidak dibagi tetap di Dompet Utama.
        </p>
        {(p.split_targets ?? []).map((t) => (
          <TextField
            key={t.id}
            label={`Ke ${t.name}`}
            prefix="Rp"
            value={split[t.id] ?? ''}
            maxAmount={Math.max(0, splittable - chosen + (Number(split[t.id]) || 0))}
            fill={splittable - chosen + (Number(split[t.id]) || 0) >= 1 ? { label: 'Semua sisa', value: Math.floor(splittable - chosen + (Number(split[t.id]) || 0)) } : undefined}
            onChange={(e) => setSplit({ ...split, [t.id]: e.target.value })}
            error={over ? 'Melebihi sisa Dompet Utama.' : errors.main_split?.[0]}
          />
        ))}
        {(p.split_targets ?? []).length > 1 && splittable > 0 && (
          <div className="quick-amt">
            <button type="button" className="chip-btn" onClick={() => {
              const ts = p.split_targets ?? []
              const each = Math.floor(splittable / ts.length)
              setSplit(Object.fromEntries(ts.map((t) => [t.id, String(each)])))
            }}>Bagi rata</button>
          </div>
        )}
      </section>

      {p.leftover_suggestion && (
        <p className="hint">
          Kantong Sisa {rp(p.leftover_suggestion.balance)} sudah melewati ambang <Amt v={p.leftover_suggestion.threshold} />. Pertimbangkan memindahkannya ke Tabungan.
        </p>
      )}

      {!p.target.closable && (
        <p className="hint">Periode {periodLabel(p.target.period)} baru bisa ditutup setelah {dayLabel(p.target.ends_on)}.</p>
      )}
      {done.error && !Object.keys(errors).length && <p className="error" role="alert">{done.error.message}</p>}
      {errors.accept_unpaid && <p className="error" role="alert">{errors.accept_unpaid[0]}</p>}
      {errors.period && <p className="error" role="alert">{errors.period[0]}</p>}
      <button
        className="btn wide"
        type="button"
        aria-busy={done.isPending}
        disabled={blocked || done.isPending}
        onClick={() =>
          done.mutate({
            accept_unpaid: accept,
            main_split: Object.entries(split).filter(([, v]) => Number(v) > 0).map(([id, amount]) => ({ pocket_id: Number(id), amount })),
          })
        }
      >
        Tutup bulan {periodLabel(p.target.period)}
      </button>
      <p className="hint">Penutupan tidak bisa dibatalkan. Koreksi dilakukan lewat entri susulan.</p>
    </>
  )
}

export function PeriodCloseBalance() {
  const { data } = useQuery({ queryKey: ['closing-preview'], queryFn: fetchClosingPreview })
  if (!data) return <PeriodCloseSkeleton />
  return (
    <>
      <PageTitle title="Saldo kantong" />
      <div className="sec-head"><h2>Saldo kantong{data.target ? ` ${periodLabel(data.target.period)}` : ''}</h2></div>
      {data.summary && <BalanceRows pockets={data.summary.pockets} showOpening />}
    </>
  )
}
