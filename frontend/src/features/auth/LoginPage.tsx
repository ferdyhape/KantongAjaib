import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError, login } from '@/api/api'
import LanguageSwitch from '@/components/LanguageSwitch'
import { TextField } from '@/components/ui'

export default function LoginPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const mutation = useMutation({
    mutationFn: () => login(email, password),
    onSuccess: (user) => queryClient.setQueryData(['me'], user),
    onError: (e) => {
      if (e instanceof ApiError && e.status === 409) navigate(`/verify-email?email=${encodeURIComponent(email)}`)
    },
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    mutation.mutate()
  }

  const emailError = mutation.error instanceof ApiError ? mutation.error.errors.email?.[0] : undefined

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
        <form className="card" onSubmit={submit}>
          <div className="auth-title">
            <h1>{t('auth.login.title')}</h1>
            <p>{t('auth.login.sub')}</p>
          </div>
          <TextField label={t('auth.email')} type="email" autoComplete="username" enterKeyHint="next" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <TextField
            label={t('auth.password')}
            type="password"
            autoComplete="current-password"
            reveal
            enterKeyHint="go"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <p className="auth-link"><Link to="/forgot-password">{t('auth.login.forgot')}</Link></p>
          {mutation.isError && (
            <p className="error" role="alert">
              {emailError ?? mutation.error.message}
            </p>
          )}
          <button className="btn wide" type="submit" aria-busy={mutation.isPending} disabled={mutation.isPending}>
                      {mutation.isPending ? t('auth.login.checking') : t('auth.login.title')}
          </button>
          <p className="auth-alt">
                      {t('auth.login.noAccount')} <Link to="/register">{t('auth.register.title')}</Link>
          </p>
        </form>
      </div>
    </main>
  )
}
