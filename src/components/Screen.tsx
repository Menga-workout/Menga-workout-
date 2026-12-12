import type { ReactNode } from 'react'

type Props = { title: string; subtitle?: string; children?: ReactNode }

export default function Screen({ title, subtitle, children }: Props) {
  return (
    <section className="screen">
      <header className="screen__header">
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </header>
      {children}
    </section>
  )
}

export function Placeholder({ children }: { children: ReactNode }) {
  return <div className="card card--placeholder">{children}</div>
}
