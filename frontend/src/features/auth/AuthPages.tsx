import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError, forgotPassword, register, resendCode, resetPassword, verifyEmail } from '@/api/api'
import LanguageSwitch from '@/components/LanguageSwitch'
import { TextField } from '@/components/ui'

export function AuthLayout({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <main className="auth">
      <div className="auth-box">
        <section className="auth-hero">
          <div className="auth-brand">
            <span className="mark" aria-hidden="true">K</span>
            <span className="brand-name">{t('app.name')}</span>
            <LanguageSwitch />
          </div>
          <p className="auth-tag"><Trans i18nKey="auth.tagline" components={{ br: <br /> }} /></p>
        </section>
        <div className="card">
          <div className="auth-title">
            <h1>{title}</h1>
            <p>{sub}</p>
          </div>
          {children}
        </div>
      </div>
    </main>
  )
}

function fieldError(error: unknown, field: string) {
  return error instanceof ApiError ? error.errors?.[field]?.[0] : undefined
}

function FormError({ error, fields }: { error: unknown; fields: string[] }) {
  if (!(error instanceof Error)) return null
  const first = fields.map((f) => fieldError(error, f)).find(Boolean)
  return (
    <p className="error" role="alert">
      {first ?? error.message}
    </p>
  )
}

export function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const mismatch = confirm !== '' && confirm !== password
  const mutation = useMutation({
    mutationFn: () => register(name.trim(), email, password, confirm),
    onSuccess: (r) => navigate(`/verify-email?email=${encodeURIComponent(r.email)}`, { replace: true }),
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    if (confirm !== password) return
    mutation.mutate()
  }

  return (
    <AuthLayout title={t('auth.register.title')} sub={t('auth.register.sub')}>
      <form className="auth-form" onSubmit={submit}>
        <TextField label={t('auth.name')} autoComplete="name" enterKeyHint="next" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required />
        <TextField label={t('auth.email')} type="email" autoComplete="username" enterKeyHint="next" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <TextField
          label={t('auth.password')}
          type="password"
          autoComplete="new-password"
          reveal
          enterKeyHint="next"
          hint={t('auth.passwordHint')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
        <TextField
          label={t('auth.confirm')}
          type="password"
          autoComplete="new-password"
          reveal
          enterKeyHint="go"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? t('auth.mismatch') : undefined}
          required
        />
        <FormError error={mutation.error} fields={['name', 'email', 'password']} />
        <button className="btn wide" type="submit" aria-busy={mutation.isPending} disabled={mutation.isPending || mismatch}>
          {mutation.isPending ? t('auth.register.busy') : t('auth.register.title')}
        </button>
      </form>
      <p className="auth-alt">
        {t('auth.register.haveAccount')} <Link to="/">{t('auth.login.title')}</Link>
      </p>
    </AuthLayout>
  )
}

export function VerifyPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const email = params.get('email') ?? ''
  const [code, setCode] = useState('')
  const [wait, setWait] = useState(60)
  const mutation = useMutation({
    mutationFn: () => verifyEmail(email, code),
    onSuccess: (user) => {
      navigate('/', { replace: true })
      queryClient.setQueryData(['me'], user)
    },
  })
  const resend = useMutation({
    mutationFn: () => resendCode(email),
    onSuccess: () => setWait(60),
  })

  useEffect(() => {
    if (wait <= 0) return
    const id = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(id)
  }, [wait])

  function submit(e: FormEvent) {
    e.preventDefault()
    if (code.length === 6) mutation.mutate()
  }

  return (
    <AuthLayout title={t('auth.verify.title')} sub={email ? t('auth.verify.sentTo', { email }) : t('auth.verify.enterCode')}>
      <form className="auth-form" onSubmit={submit}>
        <TextField
          label={t('auth.verify.code')}
          inputMode="numeric"
          autoComplete="one-time-code"
          enterKeyHint="go"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          required
        />
        <FormError error={mutation.error ?? resend.error} fields={['code', 'email']} />
        <button className="btn wide" type="submit" aria-busy={mutation.isPending} disabled={mutation.isPending || code.length !== 6}>
          {mutation.isPending ? t('auth.login.checking') : t('auth.verify.submit')}
        </button>
      </form>
      <p className="auth-alt">
        {wait > 0 ? t('auth.verify.resendIn', { count: wait }) : <button type="button" className="link-btn" onClick={() => resend.mutate()} disabled={resend.isPending}>{t('auth.verify.resend')}</button>}
      </p>
      <p className="auth-alt">
        <Link to="/">{t('auth.backToLogin')}</Link>
      </p>
    </AuthLayout>
  )
}

export function ForgotPage() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const mutation = useMutation({ mutationFn: () => forgotPassword(email) })

  function submit(e: FormEvent) {
    e.preventDefault()
    mutation.mutate()
  }

  return (
    <AuthLayout title={t('auth.forgot.title')} sub={t('auth.forgot.sub')}>
      {mutation.isSuccess ? (
        <p className="auth-note" role="status">
          {t('auth.forgot.sent')}
        </p>
      ) : (
        <form className="auth-form" onSubmit={submit}>
          <TextField label={t('auth.email')} type="email" autoComplete="username" enterKeyHint="go" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <FormError error={mutation.error} fields={['email']} />
          <button className="btn wide" type="submit" aria-busy={mutation.isPending} disabled={mutation.isPending}>
            {mutation.isPending ? t('auth.forgot.busy') : t('auth.forgot.submit')}
          </button>
        </form>
      )}
      <p className="auth-alt">
        <Link to="/">{t('auth.backToLogin')}</Link>
      </p>
    </AuthLayout>
  )
}

export function ResetPage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const mismatch = confirm !== '' && confirm !== password
  const mutation = useMutation({
    mutationFn: () => resetPassword(token, email, password, confirm),
    onSuccess: () => navigate('/', { replace: true }),
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    if (confirm !== password) return
    mutation.mutate()
  }

  if (!token || !email)
    return (
      <AuthLayout title={t('auth.reset.title')} sub={t('auth.reset.incomplete')}>
        <p className="auth-note">{t('auth.reset.openLink')}</p>
        <p className="auth-alt">
          <Link to="/forgot-password">{t('auth.reset.requestNew')}</Link>
        </p>
      </AuthLayout>
    )

  return (
    <AuthLayout title={t('auth.reset.title')} sub={email}>
      <form className="auth-form" onSubmit={submit}>
        <TextField
          label={t('auth.reset.newPassword')}
          type="password"
          autoComplete="new-password"
          reveal
          enterKeyHint="next"
          hint={t('auth.passwordHint')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
        <TextField
          label={t('auth.confirm')}
          type="password"
          autoComplete="new-password"
          reveal
          enterKeyHint="go"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? t('auth.mismatch') : undefined}
          required
        />
        <FormError error={mutation.error} fields={['password', 'email']} />
        <button className="btn wide" type="submit" aria-busy={mutation.isPending} disabled={mutation.isPending || mismatch}>
          {mutation.isPending ? t('auth.reset.busy') : t('auth.reset.submit')}
        </button>
      </form>
    </AuthLayout>
  )
}
