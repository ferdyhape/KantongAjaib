import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError, login } from '@/api/api'
import { TextField } from '@/components/ui'

export default function LoginPage() {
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
            <span className="brand-name">Kantong Ajaib</span>
          </div>
          <p className="auth-tag">Atur uangmu<br />per kebutuhan.</p>
        </section>
        <form className="card" onSubmit={submit}>
          <div className="auth-title">
            <h1>Masuk</h1>
            <p>Selamat datang kembali</p>
          </div>
          <TextField label="Email" type="email" autoComplete="username" enterKeyHint="next" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <TextField
            label="Kata sandi"
            type="password"
            autoComplete="current-password"
            reveal
            enterKeyHint="go"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <p className="auth-link"><Link to="/forgot-password">Lupa kata sandi?</Link></p>
          {mutation.isError && (
            <p className="error" role="alert">
              {emailError ?? mutation.error.message}
            </p>
          )}
          <button className="btn wide" type="submit" aria-busy={mutation.isPending} disabled={mutation.isPending}>
            {mutation.isPending ? 'Memeriksa...' : 'Masuk'}
          </button>
          <p className="auth-alt">
            Belum punya akun? <Link to="/register">Daftar</Link>
          </p>
        </form>
      </div>
    </main>
  )
}
