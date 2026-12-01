import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ApiError, login } from './api'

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
        <div className="brand">
          <span className="mark" aria-hidden="true">K</span>
          <span className="brand-name">Kantong Ajaib</span>
        </div>
        <div className="hero">
          <p>Selamat datang</p>
          <strong>Atur uangmu per kebutuhan.</strong>
        </div>
        <form className="card" onSubmit={submit}>
          <h1>Masuk</h1>
          <label className="field">
            Email
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="field">
            Kata sandi
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {mutation.isError && (
            <p className="error" role="alert">
              {emailError ?? mutation.error.message}
            </p>
          )}
          <button className="btn" type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>
      </div>
    </main>
  )
}
