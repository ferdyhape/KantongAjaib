import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError, forgotPassword, register, resendCode, resetPassword, verifyEmail } from '@/api/api'
import { TextField } from '@/components/ui'

export function AuthLayout({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <main className="auth">
      <div className="auth-box">
        <section className="auth-hero">
          <div className="auth-brand">
            <span className="mark" aria-hidden="true">K</span>
            <span className="brand-name">Kantong Ajaib</span>
          </div>
          <p className="auth-tag">Atur uangmu<br />per kebutuhan.</p>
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
    <AuthLayout title="Daftar" sub="Buat akun, gratis">
      <form className="auth-form" onSubmit={submit}>
        <TextField label="Nama" autoComplete="name" enterKeyHint="next" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required />
        <TextField label="Email" type="email" autoComplete="username" enterKeyHint="next" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <TextField
          label="Kata sandi"
          type="password"
          autoComplete="new-password"
          reveal
          enterKeyHint="next"
          hint="Minimal 8 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
        <TextField
          label="Ulangi kata sandi"
          type="password"
          autoComplete="new-password"
          reveal
          enterKeyHint="go"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? 'Kata sandi tidak sama' : undefined}
          required
        />
        <FormError error={mutation.error} fields={['name', 'email', 'password']} />
        <button className="btn wide" type="submit" aria-busy={mutation.isPending} disabled={mutation.isPending || mismatch}>
          {mutation.isPending ? 'Mendaftar...' : 'Daftar'}
        </button>
      </form>
      <p className="auth-alt">
        Sudah punya akun? <Link to="/">Masuk</Link>
      </p>
    </AuthLayout>
  )
}

export function VerifyPage() {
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
    <AuthLayout title="Verifikasi email" sub={email ? `Kode 6 digit dikirim ke ${email}` : 'Masukkan kode dari emailmu'}>
      <form className="auth-form" onSubmit={submit}>
        <TextField
          label="Kode"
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
          {mutation.isPending ? 'Memeriksa...' : 'Verifikasi'}
        </button>
      </form>
      <p className="auth-alt">
        {wait > 0 ? `Kirim ulang kode dalam ${wait} detik` : <button type="button" className="link-btn" onClick={() => resend.mutate()} disabled={resend.isPending}>Kirim ulang kode</button>}
      </p>
      <p className="auth-alt">
        <Link to="/">Kembali ke Masuk</Link>
      </p>
    </AuthLayout>
  )
}

export function ForgotPage() {
  const [email, setEmail] = useState('')
  const mutation = useMutation({ mutationFn: () => forgotPassword(email) })

  function submit(e: FormEvent) {
    e.preventDefault()
    mutation.mutate()
  }

  return (
    <AuthLayout title="Lupa kata sandi" sub="Kami kirim tautan ke emailmu">
      {mutation.isSuccess ? (
        <p className="auth-note" role="status">
          Bila email terdaftar, tautan atur ulang sudah dikirim. Cek kotak masuk atau spam.
        </p>
      ) : (
        <form className="auth-form" onSubmit={submit}>
          <TextField label="Email" type="email" autoComplete="username" enterKeyHint="go" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <FormError error={mutation.error} fields={['email']} />
          <button className="btn wide" type="submit" aria-busy={mutation.isPending} disabled={mutation.isPending}>
            {mutation.isPending ? 'Mengirim...' : 'Kirim tautan'}
          </button>
        </form>
      )}
      <p className="auth-alt">
        <Link to="/">Kembali ke Masuk</Link>
      </p>
    </AuthLayout>
  )
}

export function ResetPage() {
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
      <AuthLayout title="Atur ulang" sub="Tautan tidak lengkap">
        <p className="auth-note">Buka tautan dari email, atau minta tautan baru.</p>
        <p className="auth-alt">
          <Link to="/forgot-password">Minta tautan baru</Link>
        </p>
      </AuthLayout>
    )

  return (
    <AuthLayout title="Atur ulang" sub={email}>
      <form className="auth-form" onSubmit={submit}>
        <TextField
          label="Kata sandi baru"
          type="password"
          autoComplete="new-password"
          reveal
          enterKeyHint="next"
          hint="Minimal 8 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
        <TextField
          label="Ulangi kata sandi"
          type="password"
          autoComplete="new-password"
          reveal
          enterKeyHint="go"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? 'Kata sandi tidak sama' : undefined}
          required
        />
        <FormError error={mutation.error} fields={['password', 'email']} />
        <button className="btn wide" type="submit" aria-busy={mutation.isPending} disabled={mutation.isPending || mismatch}>
          {mutation.isPending ? 'Menyimpan...' : 'Simpan'}
        </button>
      </form>
    </AuthLayout>
  )
}
