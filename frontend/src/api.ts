export type Health = { status: string }

export async function fetchHealth(): Promise<Health> {
  const res = await fetch('/api/health', { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Server menjawab ${res.status}`)
  return res.json()
}