import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { FreqNote, freqStatus } from '@/features/needs/FreqInfo'
import { fetchNeeds, fetchPockets, type Pocket } from '@/api/api'
import Icon from '@/components/Icon'
import { PocketLogSection } from '@/features/log/LogList'
import { PocketListSkeleton } from '@/components/Skeletons'
import { groups, normalizeKind } from './pocketGroups'
import { rp } from '@/lib/money'
import { categoryPalette, tone } from '@/lib/theme'
import { EmptyState, ErrorState, PageTitle, TextField } from '@/components/ui'

const PAGE = 20

type Kind = keyof typeof groups

export default function PocketPage() {
  const { kind: rawKind = '' } = useParams()
  const kind = normalizeKind(rawKind)
  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds, enabled: kind === 'token' })
  const [search, setSearch] = useState('')
  const [shown, setShown] = useState(PAGE)

  if (!(kind in groups)) return <Navigate to="/" replace />
  const group = groups[kind as Kind]
  const direct = new Set((needs.data ?? []).filter((n) => n.pay_method === 'direct').map((n) => n.name))
  const needBy = new Map((needs.data ?? []).map((n) => [n.name, n]))
  const needId = new Map((needs.data ?? []).map((n) => [n.name, n.id]))
  const list = (pockets.data ?? []).filter((p) => p.kind === kind && !p.archived && !direct.has(p.name))
  const total = list.reduce((s, p) => s + Number(p.balance), 0)
  const q = search.trim().toLowerCase()
  const filtered = q ? list.filter((p) => p.name.toLowerCase().includes(q)) : list
  const visible = filtered.slice(0, shown)
  const loading = pockets.isPending || (kind === 'token' && needs.isPending)

  const row = (p: Pocket, i: number) => (
    <li key={p.id} className="row" style={tone(categoryPalette[i % categoryPalette.length])}>
      <span className="tile-ic"><Icon name={group.icon} /></span>
      <Link to={needId.get(p.name) ? `/needs/${needId.get(p.name)}` : `/history?q=${encodeURIComponent(p.name)}`} className="row-main row-link">
        <strong className="row-title">{p.name}</strong>
        {needBy.get(p.name) && freqStatus(needBy.get(p.name)!)?.done && <small className="row-meta"><FreqNote need={needBy.get(p.name)!} /></small>}
      </Link>
      <b className="row-amt">{rp(Number(p.balance))}</b>
    </li>
  )

  return (
    <>
      <PageTitle title={group.title} hint="Kantong dan saldonya" />
      <section className="balance" aria-label={group.title}>
        <div>
          <p className="lbl">{group.title}</p>
          {loading ? <span className="skeleton skel-amt" aria-label="Memuat saldo" /> : <p className="amt">{pockets.isError ? '—' : rp(total)}</p>}
          <p className="hint">{group.note}</p>
        </div>
        <div className="acts">
          {kind === 'token' && <Link to="/allotment" className="act"><i><Icon name="wallet" /></i>Jatah</Link>}
          {kind === 'token' && <Link to="/needs" className="act"><i><Icon name="gear" /></i>Kelola</Link>}
          {(kind === 'main' || kind === 'leftover') && <Link to={`/savings?transfer=${(pockets.data ?? []).find((p) => p.kind === kind)?.id ?? ''}`} className="act"><i><Icon name="swap" /></i>Pindah</Link>}
          {kind === 'leftover' && <Link to="/savings?withdraw=1" className="act"><i><Icon name="coin" /></i>Tarik</Link>}
          {kind === 'token' && <Link to="/log" className="act"><i><Icon name="clock" /></i>Log</Link>}
        </div>
      </section>

      {(kind === 'main' || kind === 'leftover') && !pockets.isError && (
        <PocketLogSection pocketId={(pockets.data ?? []).find((p) => p.kind === kind)?.id} title="Mutasi terakhir" />
      )}

      {kind === 'shortfall' && !pockets.isError && <PocketLogSection kind="shortfall" />}

      {kind === 'token' && list.length > 6 && (
        <TextField label="Cari kebutuhan" type="search" value={search} onChange={(e) => { setSearch(e.target.value); setShown(PAGE) }} />
      )}

      {kind === 'token' && (
        <section aria-labelledby="h-list" className="section-group">
          <div className="sec-head"><h2 id="h-list">{loading ? 'Kebutuhan' : `${list.length} kebutuhan`}</h2></div>
          {loading ? (
            <PocketListSkeleton />
          ) : pockets.isError ? (
            <ErrorState onRetry={() => pockets.refetch()} retrying={pockets.isFetching} />
          ) : filtered.length === 0 ? (
            <EmptyState compact icon={group.icon} title={q ? 'Tidak ada yang cocok' : 'Belum ada kebutuhan berkantong token'} hint={q ? 'Coba kata kunci lain.' : undefined}>
              {q ? (
                <button type="button" className="btn soft" onClick={() => setSearch('')}>Hapus pencarian</button>
              ) : (
                <Link to="/needs" className="btn soft">Kelola kebutuhan<Icon name="chev" /></Link>
              )}
            </EmptyState>
          ) : (
            <ul className="rows stagger">{visible.map(row)}</ul>
          )}
          {filtered.length > visible.length && (
            <button type="button" className="btn wide soft" onClick={() => setShown(shown + PAGE)}>
              Tampilkan lebih banyak ({filtered.length - visible.length})
            </button>
          )}
        </section>
      )}
    </>
  )
}
