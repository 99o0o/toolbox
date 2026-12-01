import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type ToolShellProps = {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}

export default function ToolShell({ title, description, actions, children }: ToolShellProps) {
  return (
    <article className="min-w-0">
      <Link to="/" className="text-sm underline underline-offset-2">
        ← Все инструменты
      </Link>
      <div className="mt-2 flex flex-wrap items-start gap-2">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold break-words">{title}</h1>
          {description ? (
            <p className="mt-1 text-sm text-neutral-600 break-words">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      <div className="mt-4">{children}</div>
    </article>
  )
}
