import { formatFileSize, formatNumber } from '@/lib/format'
import type { PhotoItem } from './usePhotoPdf'

type PhotoListProps = {
  items: PhotoItem[]
  disabled?: boolean
  onMove: (id: string, delta: number) => void
  onRemove: (id: string) => void
}

export default function PhotoList({ items, disabled, onMove, onRemove }: PhotoListProps) {
  if (!items.length) {
    return <p className="text-sm text-neutral-500">Здесь появятся добавленные фотографии.</p>
  }

  return (
    <ol className="space-y-2">
      {items.map((item, index) => (
        <li
          key={item.id}
          className="flex min-w-0 items-center gap-2 rounded border border-neutral-300 p-2"
        >
          <img
            src={item.url}
            alt=""
            className="h-14 w-14 shrink-0 rounded border border-neutral-200 object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium" title={item.name}>
              {item.name}
            </p>
            <p className="text-xs text-neutral-600">
              {formatNumber(index + 1, 0)} · {formatFileSize(item.size)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onMove(item.id, -1)}
              disabled={disabled || index === 0}
              aria-label={`Выше: ${item.name}`}
              className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:opacity-40"
            >
              ↑
            </button>
            <button
              type="button"
              onClick={() => onMove(item.id, 1)}
              disabled={disabled || index === items.length - 1}
              aria-label={`Ниже: ${item.name}`}
              className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:opacity-40"
            >
              ↓
            </button>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              disabled={disabled}
              aria-label={`Удалить: ${item.name}`}
              className="rounded border border-neutral-300 px-2 py-1 text-xs text-red-700 hover:bg-red-50 disabled:opacity-40"
            >
              ✕
            </button>
          </div>
        </li>
      ))}
    </ol>
  )
}
