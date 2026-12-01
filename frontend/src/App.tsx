import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Route, Routes } from 'react-router-dom'
import { ApiError, fetchMe, logout } from './api'
import LoginPage from './LoginPage'
import SettingsPage from './SettingsPage'

function Beranda() {
  const queryClient = useQueryClient()
  const out = useMutation({
    mutationFn: logout,
    onSuccess: () => queryClient.setQueryData(['me'], null),
  })

  return (
    <main>
      <h1>Kantong Ajaib</h1>
      <button onClick={() => out.mutate()}>Keluar</button>
      <SettingsPage />
    </main>
  )
}

export default function App() {
  const { data: user, isPending, error } = useQuery({
    queryKey: ['me'],
    queryFn: () =>
      fetchMe().catch((e) => {
        if (e instanceof ApiError && e.status === 401) return null
        throw e
      }),
  })

  if (isPending) return <p>Memuat...</p>
  if (error) return <p role="alert">Server tidak terjangkau: {error.message}</p>
  if (!user) return <LoginPage />

  return (
    <Routes>
      <Route path="/" element={<Beranda />} />
    </Routes>
  )
}
