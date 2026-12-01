import { useQuery } from '@tanstack/react-query'
import { Route, Routes } from 'react-router-dom'
import { fetchHealth } from './api'

function Beranda() {
  const { data, error, isPending } = useQuery({ queryKey: ['health'], queryFn: fetchHealth })

  return (
    <main>
      <h1>Kantong Ajaib</h1>
      {isPending && <p>Menghubungi server...</p>}
      {error && <p role="alert">Server tidak terjangkau: {error.message}</p>}
      {data && <p>Server: {data.status}</p>}
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Beranda />} />
    </Routes>
  )
}