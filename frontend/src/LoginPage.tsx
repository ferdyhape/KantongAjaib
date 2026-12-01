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
    <main>
      <h1>Masuk</h1>
      <form onSubmit={submit}>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Kata sandi
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {mutation.isError && <p role="alert">{emailError ?? mutation.error.message}</p>}
        <button type="submit" disabled={mutation.isPending}>
          Masuk
        </button>
      </form>
    </main>
  )
}
