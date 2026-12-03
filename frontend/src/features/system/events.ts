/** Kabar dari lapisan API ke tampilan (sesi berakhir, galat server, offline) tanpa membuat api.ts bergantung pada React. */
export type SystemEvent =
  | { type: 'unauthenticated' }
  | { type: 'notice'; message: string }
  | { type: 'offline' }
  | { type: 'online' }

type Listener = (event: SystemEvent) => void

const listeners = new Set<Listener>()

export function onSystemEvent(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function emitSystemEvent(event: SystemEvent): void {
  listeners.forEach((l) => l(event))
}
