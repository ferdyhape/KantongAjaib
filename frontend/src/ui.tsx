import { Children, isValidElement, useEffect, useRef, useState, type ChangeEvent, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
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
      {error && <p className="error with-icon" role="alert"><Icon name="alert" />{error}</p>}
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
            placeholder={others.placeholder ?? ' '}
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
  const clearable = rest.type === 'search' && !rest.readOnly && !rest.disabled && String(rest.value ?? '') !== ''
  return (
    <FieldShell label={label} hint={hint} error={error} prefix={prefix}>
      <input {...rest} placeholder={rest.placeholder ?? ' '} aria-invalid={error ? true : undefined} />
      {clearable && (
        <button
          type="button"
          className="fld-clear"
          aria-label="Hapus isi"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => rest.onChange?.({ target: { value: '' }, currentTarget: { value: '' } } as unknown as ChangeEvent<HTMLInputElement>)}
        >
          <Icon name="close" />
        </button>
      )}
    </FieldShell>
  )
}

const optionText = (n: ReactNode): string => Children.toArray(n).map((c) => (isValidElement(c) ? optionText((c.props as { children?: ReactNode }).children) : String(c))).join('')

type Opt = { value: string; label: string }

function readOptions(children: ReactNode): Opt[] {
  const out: Opt[] = []
  Children.toArray(children).forEach((c) => {
    if (isValidElement(c) && c.type === 'option') {
      const p = c.props as { value?: string | number; children?: ReactNode }
      out.push({ value: String(p.value ?? optionText(p.children)), label: optionText(p.children) })
    }
  })
  return out
}

/** Daftar pilihan dalam lembar bawah. Kolom cari muncul bila opsinya banyak. */
function PickerSheet({ title, options, value, search, onPick, onClose }: { title: string; options: Opt[]; value: string; search: boolean; onPick: (v: string) => void; onClose: () => void }) {
  const [q, setQ] = useState('')
  const listRef = useRef<HTMLUListElement>(null)
  useEffect(() => {
    // Capture di window agar Escape hanya menutup lembar ini, bukan lembar di bawahnya.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'center' })
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const shown = q.trim() ? options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase())) : options
  return createPortal(
    <div className="sheet-back picker-back" onClick={onClose}>
      <div className="sheet picker" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="round small" onClick={onClose} aria-label="Tutup"><Icon name="close" /></button>
        </div>
        {search && (
          <div className="picker-search">
            <Icon name="search" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari" aria-label={`Cari ${title}`} autoFocus />
          </div>
        )}
        <ul className="picker-list" role="listbox" aria-label={title} ref={listRef}>
          {shown.map((o) => (
            <li key={o.value} role="option" aria-selected={o.value === value}>
              <button type="button" onClick={() => { onPick(o.value); onClose() }}>
                <span>{o.label}</span>
                {o.value === value && <Icon name="check" />}
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="picker-empty">Tidak ada yang cocok.</li>}
        </ul>
      </div>
    </div>,
    document.body,
  )
}

export function SelectField({ label, hint, error, children, sheet, ...rest }: Omit<FieldProps, 'prefix'> & SelectHTMLAttributes<HTMLSelectElement> & { sheet?: boolean }) {
  const [open, setOpen] = useState(false)
  const options = readOptions(children)
  const usePicker = sheet || options.length > 7
  if (!usePicker) {
    return (
      <FieldShell label={label} hint={hint} error={error}>
        <select {...rest}>{children}</select>
      </FieldShell>
    )
  }
  const current = options.find((o) => o.value === String(rest.value ?? ''))
  const pick = (v: string) => rest.onChange?.({ target: { value: v }, currentTarget: { value: v } } as unknown as ChangeEvent<HTMLSelectElement>)
  return (
    <>
      <FieldShell label={label} hint={hint} error={error}>
        <button type="button" className="fld-pick" aria-haspopup="dialog" aria-invalid={error ? true : undefined} disabled={rest.disabled} onClick={() => setOpen(true)}>
          <span>{current?.label ?? ''}</span>
          <Icon name="chev" />
        </button>
      </FieldShell>
      {open && <PickerSheet title={label} options={options} value={String(rest.value ?? '')} search={options.length > 7 && !sheet} onPick={pick} onClose={() => setOpen(false)} />}
    </>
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