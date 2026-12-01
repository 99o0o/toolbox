import { Suspense, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import ToolShell from '@/components/ToolShell'
import { getTool } from '@/registry/tools'
import { pushRecentTool } from '@/lib/storage'

export default function ToolPage() {
  const { id } = useParams()
  const tool = id ? getTool(id) : undefined

  useEffect(() => {
    if (tool) pushRecentTool(tool.id)
  }, [tool])

  if (!tool) {
    return (
      <div>
        <h1 className="text-xl font-semibold">Инструмент не найден</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Возможно, ссылка устарела или инструмент ещё не добавлен в реестр.
        </p>
        <p className="mt-2">
          <Link to="/" className="underline underline-offset-2">
            На главную
          </Link>
        </p>
      </div>
    )
  }

  const Component = tool.component

  return (
    <ToolShell title={tool.title} description={tool.description}>
      <Suspense fallback={<p className="text-sm text-neutral-500">Загрузка…</p>}>
        <Component />
      </Suspense>
    </ToolShell>
  )
}
