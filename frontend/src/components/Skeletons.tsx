import { Fragment, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from './Icon'

/* Loading skeletons: use each page's real layout classes so the shape matches the content exactly. */

const Bar = ({ w = 60, thin = false }: { w?: 20 | 30 | 40 | 60 | 70 | 90; thin?: boolean }) => (
  <span className={`skel-bar w${w}${thin ? ' thin' : ''}`} />
)

function Root({ label, children }: { label?: string; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="skel-page" role="status" aria-busy="true" aria-label={label ?? t('common.loading')}>
      {children}
    </div>
  )
}

/** Purple hero card (.balance): label, amount, and round action buttons. */
export function SkHero({ acts = 0, foot = false }: { acts?: number; foot?: boolean }) {
  return (
    <section className="balance" aria-hidden="true">
      <div>
        <Bar w={40} thin />
        <span className="skeleton skel-amt" />
      </div>
      {acts > 0 && (
        <div className="acts">
          {Array.from({ length: acts }, (_, i) => (
            <span key={i} className="act skel-act"><i /><Bar w={90} thin /></span>
          ))}
        </div>
      )}
      {foot && <Bar w={60} thin />}
    </section>
  )
}

export function SkHead() {
  return <div className="sec-head"><Bar w={40} /></div>
}

type RowOpts = { n?: number; icon?: boolean; sub?: boolean; amount?: boolean; acts?: number; btn?: boolean; link?: boolean; stack?: boolean }

/** List of rows (.rows). `link` mimics the Home link row; `acts` mimics the small round button at the end. */
export function SkRows({ n = 12, icon = true, sub = true, amount = true, acts = 0, btn = false, link = false, stack = false }: RowOpts) {
  return (
    <ul className="rows" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const inner = (
          <>
            {icon && <span className={`tile-ic skel-ic${link ? ' sm' : ''}`} />}
            <span className="row-main skel-txt"><Bar w={60} />{stack && <Bar w={30} />}{sub && <Bar w={40} thin />}</span>
            {amount && !stack && <Bar w={20} />}
            {btn && <span className="skel-btn" />}
            {Array.from({ length: acts }, (_, k) => <span key={k} className="round small skel-ic" />)}
            {link && <Icon name="chev" />}
          </>
        )
        return link ? <li key={i}><div className="link-row">{inner}</div></li> : <li key={i} className="row">{inner}</li>
      })}
    </ul>
  )
}

/** One section: title + list of rows. */
export function SkSection(props: RowOpts) {
  return (
    <section className="section-group" aria-hidden="true">
      <SkHead />
      <SkRows {...props} />
    </section>
  )
}

/** Daftar transaksi (.trx) dengan kepala hari, seperti TxnList. */
export function SkTrx({ days = [3, 4, 3] }: { days?: number[] }) {
  return (
    <div aria-hidden="true">
      {days.map((n, d) => (
        <div key={d}>
          <h3 className="day-head"><Bar w={30} thin /></h3>
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className="trx">
              <span className="ic skel-ic" />
              <span className="trx-main"><Bar w={60} /></span>
              <Bar w={20} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

/** Detail list (.detail): label on the left, value on the right. */
export function SkDetail({ n = 3 }: { n?: number }) {
  return (
    <section className="section-group" aria-hidden="true">
      <SkHead />
      <dl className="detail">
        {Array.from({ length: n }, (_, i) => (
          <Fragment key={i}><dt><Bar w={60} thin /></dt><dd><Bar w={40} thin /></dd></Fragment>
        ))}
      </dl>
    </section>
  )
}

export function SkBlock({ h }: { h: 'chart' | 'field' | 'card' }) {
  return <div className={`skeleton skel-${h}`} aria-hidden="true" />
}

/** Kelompok pengaturan: judul kecil lalu kartu berisi baris tautan. */
function SkGroup({ n }: { n: number }) {
  return (
    <section className="group" aria-hidden="true">
      <h2 className="group-title"><Bar w={30} thin /></h2>
      <div className="group-card list">
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className="link-row">
            <span className="row-main skel-txt"><Bar w={40} /><Bar w={60} thin /></span>
            <Icon name="chev" />
          </div>
        ))}
      </div>
    </section>
  )
}

export function HomePocketsSkeleton() {
  const { t } = useTranslation()
  return <div aria-busy="true" aria-label={t('skeleton.pockets')}><SkRows n={10} link /></div>
}

export function PocketListSkeleton() {
  const { t } = useTranslation()
  return <div aria-busy="true" aria-label={t('skeleton.needs')}><SkRows n={12} /></div>
}

export function SavingsSkeleton() {
  return (
    <Root>
      <SkHero acts={1} />
      <SkSection n={1} stack acts={2} />
      <SkSection n={8} stack acts={1} />
    </Root>
  )
}

export function AllotmentSkeleton() {
  return (
    <Root>
      <SkHero foot />
      <SkSection n={12} />
    </Root>
  )
}

export function BillsSkeleton() {
  return (
    <Root>
      <SkHero foot />
      <SkSection n={10} btn acts={1} amount={false} />
    </Root>
  )
}

export function NotificationsSkeleton() {
  return (
    <Root>
      <SkSection n={8} amount={false} />
    </Root>
  )
}

export function PeriodCloseSkeleton() {
  return (
    <Root>
      <SkHero foot />
      <SkSection n={4} icon={false} />
      <SkSection n={8} icon={false} />
    </Root>
  )
}

export function ReportsSkeleton() {
  const { t } = useTranslation()
  return (
    <Root label={t('skeleton.reports')}>
      <div className="card skel-card" aria-hidden="true"><Bar w={30} thin /><span className="skeleton skel-field" /></div>
      <SkSection n={10} />
    </Root>
  )
}

export function SettingsSkeleton() {
  return (
    <Root>
      <SkGroup n={4} />
      <SkGroup n={3} />
      <SkGroup n={2} />
      <SkGroup n={3} />
    </Root>
  )
}

export function NeedsSkeleton() {
  return <Root><SkRows n={14} acts={1} /></Root>
}

export function PeriodListSkeleton() {
  return <Root><SkRows n={12} /></Root>
}

export function NeedDetailSkeleton() {
  return (
    <Root>
      <SkHero acts={2} foot />
      <SkDetail n={3} />
      <section className="section-group" aria-hidden="true"><SkHead /><SkTrx days={[4, 3]} /></section>
    </Root>
  )
}

export function PocketDetailSkeleton() {
  return (
    <Root>
      <SkHero acts={2} foot />
      <SkSection n={6} />
    </Root>
  )
}

export function TransactionDetailSkeleton() {
  return (
    <Root>
      <SkHero foot />
      <SkDetail n={4} />
      <span className="skeleton skel-auth-btn" aria-hidden="true" />
    </Root>
  )
}

export function PeriodDetailSkeleton() {
  return (
    <Root>
      <SkHero foot />
      <SkSection n={6} icon={false} sub={false} />
      <SkSection n={8} sub={false} />
    </Root>
  )
}

export function TxnListSkeleton() {
  return <Root><SkTrx /></Root>
}

/** Login page: brand in the middle, then the form card (title, two fields, button). */
export function AuthSkeleton() {
  const { t } = useTranslation()
  return (
    <main className="auth">
      <div className="auth-box" role="status" aria-busy="true" aria-label={t('common.loading')}>
        <section className="auth-hero" aria-hidden="true">
          <div className="auth-brand">
            <span className="skeleton skel-mark" />
            <Bar w={40} />
          </div>
          <div className="auth-tag skel-tag"><Bar w={70} /><Bar w={60} /></div>
        </section>
        <div className="card auth-skel-card" aria-hidden="true">
          <Bar w={30} />
          {[0, 1].map((i) => (
            <div key={i} className="field"><Bar w={20} thin /><span className="skeleton skel-field" /></div>
          ))}
          <span className="skeleton skel-auth-btn" />
        </div>
      </div>
    </main>
  )
}