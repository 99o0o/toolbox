import { Link } from 'react-router-dom'
import type { Tool } from '@/registry/tools'

type ToolCardProps = {
  tool: Tool
  favorite: boolean
  onToggleFavorite: (id: string) => void
}

export default function ToolCard({ tool, favorite, onToggleFavorite }: ToolCardProps) {
  return (
    <li className="flex items-start gap-2 rounded border border-neutral-300 p-3">
      <div className="min-w-0 flex-1">
        <Link
          to={`/tool/${tool.id}`}
          className="font-medium break-words underline-offset-2 hover:underline"
        >
          {tool.title}
        </Link>
        <p className="mt-1 text-sm text-neutral-600 break-words">{tool.description}</p>
      </div>
      <button
        type="button"
        onClick={() => onToggleFavorite(tool.id)}
        aria-pressed={favorite}
        aria-label={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
        title={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
        className="shrink-0 rounded border border-neutral-300 px-2 py-0.5 text-lg leading-none"
      >
        {favorite ? '★' : '☆'}
      </button>
    </li>
  )
}
