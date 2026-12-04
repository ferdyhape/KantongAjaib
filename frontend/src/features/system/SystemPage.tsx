import type { ReactNode } from 'react'

type Props = { code: string; title: string; text: string; children?: ReactNode; testId?: string }

/** A single shell for system pages (404, 403, 500, offline) so they look uniform. */
export default function SystemPage({ code, title, text, children, testId }: Props) {
  return (
    <section className="system-page" data-testid={testId}>
      <p className="system-code" aria-hidden="true">{code}</p>
      <h1>{title}</h1>
      <p className="system-text">{text}</p>
      {children && <div className="system-actions">{children}</div>}
    </section>
  )
}
