import { Children, isValidElement, useEffect, useRef, useState, type ChangeEvent, type InputHTMLAttributes, type ReactNode, type RefObject, type SelectHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import Icon, { type IconName } from './Icon'
import { rp, rpShort } from '@/lib/money'
import { monthYear, rulesFor } from '@/lib/format'
import { MOCK_EVENT, currentMockHeight } from './KeyboardMock'
import { evalExpr, hasOperator, parseAmount } from '@/lib/amountInput'

type FieldProps = {
  label: string
  hint?: string
  error?: string
  prefix?: string
  children: ReactNode
}

/** Reference-styled input box: small label inside the box, the value below it. */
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

const groupThousands = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, rulesFor().thousands)

type TextFieldProps = Omit<FieldProps, 'children'> &
  InputHTMLAttributes<HTMLInputElement> & {
    /** Only prefix="Rp": upper bound of the amount (capped, cannot exceed). */
    maxAmount?: number
    /** Only prefix="Rp": quick-fill buttons, e.g. "All" or "Exact". */
    fill?: { label: string; value: string | number }
    /** Only type="password": show/hide button. */
    reveal?: boolean
  }

export function TextField({ label, hint, error, prefix, maxAmount, fill, reveal, ...rest }: TextFieldProps) {
  const { t } = useTranslation()
  const [focused, setFocused] = useState(false)
  const [shown, setShown] = useState(false)
  const [expr, setExpr] = useState<string | null>(null)
  if (prefix === 'Rp') {
    // Rupiah amount: shown with thousands separators, the value passed to the caller stays a plain number.
    const { value, onChange, ...others } = rest
    const raw = String(value ?? '').split('.')[0].replace(/\D/g, '')
    const emit = (digits: string) => {
      const capped = maxAmount !== undefined && digits !== '' && Number(digits) > maxAmount ? String(Math.floor(maxAmount)) : digits
      onChange?.({ target: { value: capped }, currentTarget: { value: capped } } as unknown as ChangeEvent<HTMLInputElement>)
    }
    const editable = !others.readOnly && !others.disabled
    const quick = [{ l: '000', f: (n: number) => n * 1000 }, ...[1, 10, 100].map((k) => ({ l: t('ui.field.quickAdd', { amount: k, unit: rulesFor().short[0] }), f: (n: number) => n + k * 1000 }))]
    return (
      <>
        <FieldShell label={label} hint={expr !== null ? `= Rp ${groupThousands(raw) || 0}` : hint} error={error} prefix={prefix}>
          <input
            {...others}
            inputMode="numeric"
            placeholder={others.placeholder ?? ' '}
            value={expr ?? groupThousands(raw)}
            onPaste={(e) => {
              const n = parseAmount(e.clipboardData.getData('text'))
              if (n === null) return
              e.preventDefault()
              setExpr(null)
              emit(String(n))
            }}
            onChange={(e) => {
              if (hasOperator(e.target.value)) {
                setExpr(e.target.value)
                const v = evalExpr(e.target.value)
                if (v !== null && v >= 0) emit(String(Math.floor(v)))
                return
              }
              setExpr(null)
              const rules = rulesFor()
              const short = e.target.value.trim().match(new RegExp(`^(\\d+)\\s*(${Object.keys(rules.suffixes).join('|')})$`, 'i'))
              const digits = short
                ? String(Number(short[1]) * rules.suffixes[short[2].toLowerCase()])
                : e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
              emit(digits)
            }}
            aria-invalid={error ? true : undefined}
            onFocus={(e) => { setFocused(true); others.onFocus?.(e) }}
            onBlur={(e) => { setFocused(false); setExpr(null); others.onBlur?.(e) }}
          />
        </FieldShell>
        {editable && (focused || fill) && (
          <div className="quick-amt" role="group" aria-label={t('ui.field.quickAmounts')}>
            {fill && <button type="button" className="chip-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => emit(String(fill.value))}>{fill.label}</button>}
            {focused && quick.map((q) => (
              <button key={q.l} type="button" className="chip-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => emit(String(q.f(Number(raw || 0))))}>{q.l}</button>
            ))}
            {focused && <button type="button" className="chip-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => emit('')}>{t('common.delete')}</button>}
          </div>
        )}
      </>
    )
  }
  const isSearch = rest.type === 'search'
  const clearable = isSearch && !rest.readOnly && !rest.disabled && String(rest.value ?? '') !== ''
  const isPassword = rest.type === 'password' && reveal
  const defaults: InputHTMLAttributes<HTMLInputElement> = {}
  if (isSearch) defaults.enterKeyHint = 'search'
  if (rest.type === 'email') { defaults.inputMode = 'email'; defaults.autoCapitalize = 'none'; defaults.spellCheck = false }
  return (
    <FieldShell label={label} hint={hint} error={error} prefix={prefix}>
      <input {...defaults} {...rest} type={isPassword && shown ? 'text' : rest.type} placeholder={rest.placeholder ?? ' '} aria-invalid={error ? true : undefined} />
      {isPassword && (
        <button type="button" className="fld-clear" aria-label={shown ? t('ui.field.hidePassword') : t('ui.field.showPassword')} aria-pressed={shown} onMouseDown={(e) => e.preventDefault()} onClick={() => setShown((s) => !s)}>
          <Icon name={shown ? 'eye-off' : 'eye'} />
        </button>
      )}
      {clearable && (
        <button
          type="button"
          className="fld-clear"
          aria-label={t('ui.field.clear')}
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

/** Locks page scrolling behind an open sheet (counted, because sheets can stack). */
let scrollLocks = 0
function useScrollLock() {
  useEffect(() => {
    if (scrollLocks++ === 0) document.body.style.overflow = 'hidden'
    return () => { if (--scrollLocks === 0) document.body.style.overflow = '' }
  }, [])
}
/** On-screen keyboard: lifts the sheet by the covered part of the screen, and scrolls the focused field to the middle. */
function useKeyboardInset(backRef: RefObject<HTMLDivElement | null>, centerFocus = true) {
  useEffect(() => {
    const vv = window.visualViewport
    let t: number | undefined
    const sheet = backRef.current?.querySelector<HTMLElement>('.sheet')
    // A sheet that already touches the top edge of the screen is not rounded.
    const markFull = () => {
      const back = backRef.current
      if (!back || !sheet) return
      const kb = Number.parseFloat(back.style.getPropertyValue('--kb')) || 0
      sheet.toggleAttribute('data-full', sheet.offsetHeight >= back.clientHeight - kb - 1)
    }
    const ro = sheet && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(markFull) : null
    if (sheet) ro?.observe(sheet)
    const sync = () => {
      const real = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0
      const kb = Math.max(real, currentMockHeight())
      backRef.current?.style.setProperty('--kb', `${kb}px`)
      backRef.current?.toggleAttribute('data-kb', kb > 0)
      backRef.current?.style.setProperty('--vv-top', `${vv && real > 0 ? vv.offsetTop : 0}px`)
      backRef.current?.style.setProperty('--vv-h', real > 0 && vv ? `${vv.height}px` : `${window.innerHeight - kb}px`)
      markFull()
      const el = document.activeElement
      if (centerFocus && kb > 0 && el instanceof HTMLElement && backRef.current?.contains(el) && el.matches('input, textarea')) {
        window.clearTimeout(t)
        t = window.setTimeout(() => el.scrollIntoView({ block: 'center' }), 50)
      }
    }
    sync()
    vv?.addEventListener('resize', sync)
    vv?.addEventListener('scroll', sync)
    window.addEventListener(MOCK_EVENT, sync)
    return () => { ro?.disconnect(); window.clearTimeout(t); vv?.removeEventListener('resize', sync); vv?.removeEventListener('scroll', sync); window.removeEventListener(MOCK_EVENT, sync) }
  }, [backRef])
}

/** List of choices in a bottom sheet. A search field appears when there are many options. */
function PickerSheet({ title, options, value, search, onPick, onClose }: { title: string; options: Opt[]; value: string; search: boolean; onPick: (v: string) => void; onClose: () => void }) {
  const { t } = useTranslation()
  const [q, setQ] = useState('')
  const listRef = useRef<HTMLUListElement>(null)
  const backRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Capture on window so Escape only closes this sheet, not the one below it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: 'center' })
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  useKeyboardInset(backRef, false)
  useScrollLock()

  const shown = q.trim() ? options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase())) : options
  return createPortal(
    <div className="sheet-back picker-back" ref={backRef} onClick={onClose}>
      <div className={`sheet picker floating${search ? ' has-search' : ''}`} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
        </div>
        <ul className="picker-list" role="listbox" aria-label={title} ref={listRef}>
          {shown.map((o) => (
            <li key={o.value} role="option" aria-selected={o.value === value}>
              <button type="button" onClick={() => { onPick(o.value); onClose() }}>
                <span>{o.label}</span>
                {o.value === value && <Icon name="check" />}
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="picker-empty">{t('ui.picker.empty')}</li>}
        </ul>
        <div className="picker-foot">
          {search && (
            <div className="picker-search">
              <Icon name="search" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('common.search')} aria-label={t('ui.picker.search', { title })} />
            </div>
          )}
          <button type="button" className="round" onClick={onClose} aria-label={t('common.close')}><Icon name="close" /></button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/** Choices above this count automatically get a search field; searchable on SelectField overrides (true/false). */
const SEARCH_MIN_OPTIONS = 7

export function SelectField({ label, hint, error, children, searchable, ...rest }: Omit<FieldProps, 'prefix'> & SelectHTMLAttributes<HTMLSelectElement> & { searchable?: boolean }) {
  const [open, setOpen] = useState(false)
  const options = readOptions(children)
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
      {open && <PickerSheet title={label} options={options} value={String(rest.value ?? '')} search={searchable ?? options.length > SEARCH_MIN_OPTIONS} onPick={pick} onClose={() => setOpen(false)} />}
    </>
  )
}

type SegmentedProps<T extends string> = {
  label: string
  hint?: string
  value: T
  options: { id: T; label: string }[]
  onChange: (v: T) => void
}

/** Single choice as a pill; used for 2 to 4 short options. */
export function Segmented<T extends string>({ label, hint, value, options, onChange }: SegmentedProps<T>) {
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
      {hint && <p className="hint">{hint}</p>}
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

/** Sheet from the bottom (like "Add Money" in the reference). Escape and a tap on the backdrop close it. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useTranslation()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  const backRef = useRef<HTMLDivElement>(null)
  useKeyboardInset(backRef)
  useScrollLock()

  return (
    <div className="sheet-back" ref={backRef} onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="round small" onClick={onClose} aria-label={t('common.close')}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/** One group with a small title on top, its content in a single card. */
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

/** Abbreviated secondary amount. The full amount is always in title/aria-label; `tap` makes it tappable to reveal the exact number. */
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

/** Uniform empty state: icon, title, explanation, and one action if any. `compact` for inside a small section. */
/** Visible page title: one `h1` per page, with a short caption below it. */
export function PageTitle({ title, hint }: { title: string; hint?: ReactNode }) {
  return (
    <header className="page-title">
      <div className="page-title-text">
        <h1>{title}</h1>
        {hint && <p>{hint}</p>}
      </div>
    </header>
  )
}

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

const clamp = (n: number, min?: number, max?: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n))

/** K1: small whole-number count. - and + buttons, typing directly is still allowed; the value is clamped to min/max. */
export function Stepper({ label, value, onChange, min = 0, max, step = 1, hint, error, unit }: { label: string; value: string; onChange: (v: string) => void; min?: number; max?: number; step?: number; hint?: string; error?: string; unit?: string }) {
  const { t } = useTranslation()
  const n = value === '' ? null : Number(value)
  const set = (x: number) => onChange(String(clamp(x, min, max)))
  return (
    <div className="fld-wrap">
      <div className="stepper" role="group" aria-label={label} data-invalid={error ? '' : undefined}>
        <span className="stepper-label">{label}</span>
        <div className="stepper-ctl">
          <button type="button" className="stepper-btn" aria-label={t('ui.stepper.decrease', { label })} disabled={n !== null && n <= min} onClick={() => set((n ?? min + step) - step)}><Icon name="minus" /></button>
          <input
            inputMode="numeric"
            aria-label={label}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-invalid={error ? true : undefined}
            value={value}
            placeholder="0"
            onChange={(e) => {
              const d = e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
              onChange(d !== '' && max !== undefined && Number(d) > max ? String(max) : d)
            }}
            onBlur={() => value !== '' && Number(value) < min && set(min)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') { e.preventDefault(); set((n ?? min - step) + step) }
              if (e.key === 'ArrowDown') { e.preventDefault(); set((n ?? min + step) - step) }
            }}
          />
          <button type="button" className="stepper-btn" aria-label={t('ui.stepper.increase', { label })} disabled={n !== null && max !== undefined && n >= max} onClick={() => set((n ?? min - step) + step)}><Icon name="plus" /></button>
        </div>
        {unit && <span className="stepper-unit">{unit}</span>}
      </div>
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  )
}

/** Pemilih berbentuk grid sel (hari, jam) dalam lembar bawah. */
function GridSheet({ title, cells, value, cols, extra, onPick, onClose }: { title: string; cells: Opt[]; value: string; cols: number; extra?: Opt; onPick: (v: string) => void; onClose: () => void }) {
  const { t } = useTranslation()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])
  const pick = (v: string) => { onPick(v); onClose() }
  return createPortal(
    <div className="sheet-back picker-back" onClick={onClose}>
      <div className="sheet picker" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="round small" onClick={onClose} aria-label={t('common.close')}><Icon name="close" /></button>
        </div>
        <div className="grid-pick" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} role="listbox" aria-label={title}>
          {cells.map((c) => (
            <button key={c.value} type="button" role="option" aria-selected={c.value === value} className="grid-cell" onClick={() => pick(c.value)} autoFocus={c.value === value}>{c.label}</button>
          ))}
        </div>
        {extra && <button type="button" className="btn wide soft" onClick={() => pick(extra.value)}>{extra.label}</button>}
      </div>
    </div>,
    document.body,
  )
}

function GridField({ label, hint, error, display, children }: { label: string; hint?: string; error?: string; display: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <FieldShell label={label} hint={hint} error={error}>
        <button type="button" className="fld-pick" aria-haspopup="dialog" aria-invalid={error ? true : undefined} onClick={() => setOpen(true)}>
          <span>{display}</span>
          <Icon name="chev" />
        </button>
      </FieldShell>
      {open && children(() => setOpen(false))}
    </>
  )
}

/** K2: pilih tanggal 1..max (grid ketuk). */
export function DayGrid({ label, value, onChange, max = 31, hint, error }: { label: string; value: string; onChange: (v: string) => void; max?: number; hint?: string; error?: string }) {
  const { t } = useTranslation()
  const cells = Array.from({ length: max }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))
  return (
    <GridField label={label} hint={hint} error={error} display={value ? t('ui.dayGrid.display', { day: value }) : ''}>
      {(close) => <GridSheet title={label} cells={cells} value={value} cols={7} onPick={onChange} onClose={close} />}
    </GridField>
  )
}

/** K3: pilih jam 0-23 (grid ketuk); `defaultLabel` menambah opsi kosong "Bawaan". */
export function HourPicker({ label, value, onChange, defaultLabel, hint, error }: { label: string; value: string; onChange: (v: string) => void; defaultLabel?: string; hint?: string; error?: string }) {
  const { t } = useTranslation()
  const pad = (h: number) => t('ui.hour', { hour: String(h).padStart(2, '0') })
  const cells = Array.from({ length: 24 }, (_, i) => ({ value: String(i), label: pad(i) }))
  const display = value === '' ? (defaultLabel ?? '') : pad(Number(value))
  return (
    <GridField label={label} hint={hint} error={error} display={display}>
      {(close) => <GridSheet title={label} cells={cells} value={value} cols={4} extra={defaultLabel ? { value: '', label: defaultLabel } : undefined} onPick={onChange} onClose={close} />}
    </GridField>
  )
}

const todayLocal = () => new Date().toLocaleDateString('sv-SE')

/** K4: date with Today / Yesterday chips. Value is YYYY-MM-DD. */
export function DateField({ label, value, onChange, min, max, hint, error }: { label: string; value: string; onChange: (v: string) => void; min?: string; max?: string; hint?: string; error?: string }) {
  const { t } = useTranslation()
  const day = (offset: number) => {
    const d = new Date()
    d.setDate(d.getDate() + offset)
    return d.toLocaleDateString('sv-SE')
  }
  const chips = [{ l: t('ui.date.today'), v: todayLocal() }, { l: t('ui.date.yesterday'), v: day(-1) }].filter((c) => (!max || c.v <= max) && (!min || c.v >= min))
  return (
    <>
      <TextField label={label} type="date" value={value} min={min} max={max} hint={hint} error={error} onChange={(e) => onChange(e.target.value)} />
      <div className="quick-amt" role="group" aria-label={t('ui.date.quick')}>
        {chips.map((c) => (
          <button key={c.l} type="button" className="chip-btn" aria-pressed={value === c.v} onClick={() => onChange(c.v)}>{c.l}</button>
        ))}
      </div>
    </>
  )
}

const shiftMonth = (tm: string, by: number) => {
  const [t, m] = tm.split('-').map(Number)
  const d = new Date(t, m - 1 + by, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
export function MonthStepper({ label, value, onChange, min, max, allLabel }: { label: string; value: string; onChange: (v: string) => void; min?: string; max?: string; allLabel?: string }) {
  const { t } = useTranslation()
  const base = value || max || todayLocal().slice(0, 7)
  const prev = shiftMonth(base, -1)
  const next = shiftMonth(base, 1)
  const now = todayLocal().slice(0, 7)
  const showNow = !!value && value !== now && (!min || now >= min) && (!max || now <= max)
  return (
    <div className="fld-wrap">
      <div className="monthstep" role="group" aria-label={label}>
        <span className="stepper-label">{label}</span>
        <div className="stepper-ctl">
          <button type="button" className="stepper-btn" aria-label={t('ui.month.prev')} disabled={!!min && prev < min} onClick={() => onChange(prev)}><Icon name="back" /></button>
          <span className="monthstep-val" aria-live="polite">{value ? monthYear(value) : (allLabel ?? t('common.all'))}</span>
                    <button type="button" className="stepper-btn" aria-label={t('ui.month.next')} disabled={!!max && next > max} onClick={() => onChange(next)}><Icon name="chev" /></button>
        </div>
      </div>
      {((allLabel && value) || showNow) && (
        <div className="quick-amt">
          {showNow && <button type="button" className="chip-btn" onClick={() => onChange(now)}>{t('ui.month.thisMonth')}</button>}
          {allLabel && value && <button type="button" className="chip-btn" aria-pressed={false} onClick={() => onChange('')}>{allLabel}</button>}
        </div>
      )}
    </div>
  )
}

/** K6: chip pilihan tunggal untuk preset. */
export function PresetChips({ label, value, options, onChange }: { label: string; value: string; options: { id: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div className="preset" role="group" aria-label={label}>
      <span className="preset-label">{label}</span>
      <div className="quick-amt">
        {options.map((o) => (
          <button key={o.id} type="button" className="chip-btn" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>{o.label}</button>
        ))}
      </div>
    </div>
  )
}

/** K11: Filter button with a badge showing the number of active filters, opens a sheet with the filter controls. */
export function FilterSheet({ count, onReset, children }: { count: number; onReset: () => void; children: ReactNode }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="btn soft filter-btn" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {t('ui.filter.title')}
        {count > 0 && <span className="count-badge" aria-label={t('ui.filter.active', { count })}>{count}</span>}
      </button>
      {open && (
        <Sheet title={t('ui.filter.title')} onClose={() => setOpen(false)}>
          <div className="sheet-form">
            {children}
            <button type="button" className="btn wide" onClick={() => setOpen(false)}>{t('ui.filter.apply')}</button>
            {count > 0 && <button type="button" className="btn wide soft" onClick={() => { onReset(); setOpen(false) }}>{t('ui.filter.clearAll')}</button>}
          </div>
        </Sheet>
      )}
    </>
  )
}

const WIB_WITA_WIT: Record<string, string> = { 'Asia/Jakarta': 'WIB', 'Asia/Makassar': 'WITA', 'Asia/Jayapura': 'WIT' }

/** K12: IANA time zone; WIB/WITA/WIT on top, the rest searchable. */
export function TimezonePicker({ label, value, onChange, hint, error }: { label: string; value: string; onChange: (v: string) => void; hint?: string; error?: string }) {
  const all = (() => {
    try {
      return (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone')
    } catch {
      return Object.keys(WIB_WITA_WIT)
    }
  })()
  const rest = all.filter((z) => !(z in WIB_WITA_WIT))
  const zones = [...Object.keys(WIB_WITA_WIT), ...rest]
  if (value && !zones.includes(value)) zones.push(value)
  const text = (z: string) => (WIB_WITA_WIT[z] ? `${z} (${WIB_WITA_WIT[z]})` : z.replace(/_/g, ' '))
  return (
    <SelectField label={label} hint={hint} error={error} value={value} onChange={(e) => onChange(e.target.value)}>
      {zones.map((z) => <option key={z} value={z}>{text(z)}</option>)}
    </SelectField>
  )
}

/** Note suggestions from history: the top three; while typing, those containing the text (S17). One tap fills. */
export function NoteChips({ notes, current, onPick }: { notes: string[]; current: string; onPick: (v: string) => void }) {
  const { t } = useTranslation()
  const typed = current.trim().toLowerCase()
  const list = notes.filter((n) => n !== current && (!typed || n.toLowerCase().includes(typed))).slice(0, 3)
  if (list.length === 0) return null
  return (
    <div className="quick-amt" role="group" aria-label={t('ui.noteChips')}>
      {list.map((n) => <button key={n} type="button" className="chip-btn" onClick={() => onPick(n)}>{n}</button>)}
    </div>
  )
}

/** Failed-to-load state with a retry button. */
export function ErrorState({ onRetry, retrying = false, title, hint }: { onRetry: () => void; retrying?: boolean; title?: string; hint?: string }) {
  const { t } = useTranslation()
  return (
    <div className="empty error-state" role="alert">
      <span className="tile-ic big bad"><Icon name="alert" /></span>
      <strong>{title ?? t('ui.errorState.title')}</strong>
      <p className="hint">{hint ?? t('ui.errorState.hint')}</p>
      <button type="button" className="btn" disabled={retrying} onClick={onRetry}>{retrying ? t('ui.errorState.loading') : t('ui.errorState.retry')}</button>
    </div>
  )
}