import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ApiError, login } from './api'
import { TextField } from './ui'

export default function LoginPage() {
  const queryClient = useQueryClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const mutation = useMutation({
    mutationFn: () => login(email, password),
    onSuccess: (user) => queryClient.setQueryData(['me'], user),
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
          <TextField label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <TextField
            label="Kata sandi"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {mutation.isError && (
            <p className="error" role="alert">
              {emailError ?? mutation.error.message}
            </p>
          )}
          <button className="btn wide" type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>
      </div>
    </main>
  )
}
