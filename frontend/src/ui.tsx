import { useEffect, useState, type ChangeEvent, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import Icon, { type IconName } from './Icon'
import { rp, rpShort } from './money'

type FieldProps = {
  label: string
  hint?: string
  error?: string
  prefix?: string
  children: ReactNode
}

/** Kotak isian bergaya referensi: label kecil di dalam kotak, nilai di bawahnya. */
function FieldShell({ label, hint, error, prefix, children }: FieldProps) {
  return (
    <div className="fld-wrap">
      <label className="fld" data-invalid={error ? '' : undefined}>
        <span className="fld-label">{label}</span>
        <span className="fld-body">
          {prefix && <span className="fld-prefix">{prefix}</span>}
          {children}
        </span>
      </label>
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  )
}

const groupRibu = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')

export function TextField({ label, hint, error, prefix, ...rest }: Omit<FieldProps, 'children'> & InputHTMLAttributes<HTMLInputElement>) {
  if (prefix === 'Rp') {
    // Nominal rupiah: tampil dengan titik ribuan, nilai ke pemanggil tetap angka murni.
    const { value, onChange, ...others } = rest
    const raw = String(value ?? '').split('.')[0].replace(/\D/g, '')
    const emit = (digits: string) =>
      onChange?.({ target: { value: digits }, currentTarget: { value: digits } } as unknown as ChangeEvent<HTMLInputElement>)
    const quick = [{ l: '000', f: (n: number) => n * 1000 }, ...[1, 10, 100].map((k) => ({ l: `+${k}rb`, f: (n: number) => n + k * 1000 }))]
    return (
      <>
        <FieldShell label={label} hint={hint} error={error} prefix={prefix}>
          <input
            {...others}
            inputMode="numeric"
            value={groupRibu(raw)}
            onChange={(e) => {
              const short = e.target.value.trim().match(/^(\d+)\s*(k|rb|jt)$/i)
              const digits = short
                ? String(Number(short[1]) * (short[2].toLowerCase() === 'jt' ? 1_000_000 : 1000))
                : e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
              emit(digits)
            }}
            aria-invalid={error ? true : undefined}
          />
        </FieldShell>
        {!others.readOnly && !others.disabled && (
          <div className="quick-amt" role="group" aria-label="Pilihan nominal cepat">
            {quick.map((q) => (
              <button key={q.l} type="button" className="chip-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => emit(String(q.f(Number(raw || 0))))}>{q.l}</button>
            ))}
            <button type="button" className="chip-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => emit('')}>Hapus</button>
          </div>
        )}
      </>
    )
  }
  return (
    <FieldShell label={label} hint={hint} error={error} prefix={prefix}>
      <input {...rest} aria-invalid={error ? true : undefined} />
    </FieldShell>
  )
}

export function SelectField({ label, hint, error, children, ...rest }: Omit<FieldProps, 'prefix'> & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FieldShell label={label} hint={hint} error={error}>
      <select {...rest}>{children}</select>
    </FieldShell>
  )
}

type SegmentedProps<T extends string> = {
  label: string
  value: T
  options: { id: T; label: string }[]
  onChange: (v: T) => void
}

/** Pilihan tunggal berbentuk kapsul; dipakai untuk 2 sampai 4 opsi pendek. */
export function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <fieldset className="seg-group">
      <legend>{label}</legend>
      <div className="seg">
        {options.map((o) => (
          <label key={o.id} className="seg-opt">
            <input type="radio" name={label} checked={value === o.id} onChange={() => onChange(o.id)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function Switch({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="switch-row">
      <span className="switch-text">
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch" aria-hidden="true" />
    </label>
  )
}

/** Lembar dari bawah (seperti "Add Money" di referensi). Escape dan ketukan latar menutup. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="round small" onClick={onClose} aria-label="Tutup">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/** Satu kelompok berjudul kecil di atas, isinya satu kartu. */
export function Group({ title, icon, note, list, children }: { title: string; icon?: IconName; note?: string; list?: boolean; children: ReactNode }) {
  return (
    <section className="group" aria-label={title}>
      <h2 className="group-title">
        {icon && <span className="group-ic"><Icon name={icon} /></span>}
        {title}
      </h2>
      <div className={list ? 'group-card list' : 'group-card'}>{children}</div>
      {note && <p className="hint group-note">{note}</p>}
    </section>
  )
}

/** Nominal sekunder yang diringkas. Nominal lengkap selalu ada di title/aria-label; `tap` membuatnya bisa diketuk untuk membuka angka exact. */
export function Amt({ v, tap = false }: { v: string | number | null | undefined; tap?: boolean }) {
  const [exact, setExact] = useState(false)
  const full = rp(v)
  if (!tap) return <span className="amt-short" title={full} aria-label={full}>{rpShort(v)}</span>
  return (
    <button type="button" className="amt-short tap" title={full} aria-label={full} aria-pressed={exact} onClick={() => setExact((e) => !e)}>
      {exact ? full : rpShort(v)}
    </button>
  )
}

export function Chip({ tone = 'neutral', children }: { tone?: 'neutral' | 'accent' | 'warn' | 'bad'; children: ReactNode }) {
  return <span className={`chip chip-${tone}`}>{children}</span>
}

/** Keadaan kosong seragam: ikon, judul, penjelasan, dan satu aksi bila ada. `compact` untuk di dalam bagian kecil. */
export function EmptyState({ icon, title, hint, compact = false, children }: { icon: IconName; title: string; hint?: ReactNode; compact?: boolean; children?: ReactNode }) {
  return (
    <div className={compact ? 'empty compact' : 'empty'}>
      <span className="tile-ic big"><Icon name={icon} /></span>
      <strong>{title}</strong>
      {hint && <p className="hint">{hint}</p>}
      {children}
    </div>
  )
}

/** Keadaan gagal memuat dengan tombol coba lagi. */
export function ErrorState({ onRetry, retrying = false, title = 'Gagal memuat', hint = 'Periksa koneksi, lalu coba lagi.' }: { onRetry: () => void; retrying?: boolean; title?: string; hint?: string }) {
  return (
    <div className="empty error-state" role="alert">
      <span className="tile-ic big bad"><Icon name="alert" /></span>
      <strong>{title}</strong>
      <p className="hint">{hint}</p>
      <button type="button" className="btn" disabled={retrying} onClick={onRetry}>{retrying ? 'Memuat...' : 'Coba lagi'}</button>
    </div>
  )
}