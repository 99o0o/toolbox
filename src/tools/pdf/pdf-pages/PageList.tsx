import { formatNumber } from '@/lib/format'
import type { PageSize } from '@/lib/pdf/render'

type PageListProps = {
  pages: number[]
  selected: Set<number>
  sizes: Record<number, PageSize>
  thumbs: Record<number, string>
  disabled?: boolean
  onToggle: (page: number) => void
  onMove: (page: number, delta: number) => void
  onRemove: (page: number) => void
}

export default function PageList({
  pages,
  selected,
  sizes,
  thumbs,
  disabled,
  onToggle,
  onMove,
  onRemove,
}: PageListProps) {
  return (
    <ol className="space-y-2">
      {pages.map((page, index) => {
        const size = sizes[page]
        return (
          <li
            key={page}
            className="flex min-w-0 items-start gap-2 rounded border border-neutral-300 p-2"
          >
            <input
              type="checkbox"
              checked={selected.has(page)}
              onChange={() => onToggle(page)}
              disabled={disabled}
              aria-label={`Выбрать страницу ${page}`}
              className="mt-1 shrink-0"
            />
            {thumbs[page] ? (
              <img
                src={thumbs[page]}
                alt={`Страница ${page}`}
                className="h-16 w-12 shrink-0 border border-neutral-200 bg-white object-contain"
              />
            ) : (
              <div className="h-16 w-12 shrink-0 rounded border border-neutral-200 bg-neutral-50" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Страница {formatNumber(page, 0)}</p>
              <p className="text-xs text-neutral-600">
                {size
                  ? `${formatNumber(Math.round(size.widthMm), 0)} × ${formatNumber(Math.round(size.heightMm), 0)} мм`
                  : 'Размер не прочитан'}
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-1">
              <button
                type="button"
                onClick={() => onMove(page, -1)}
                disabled={disabled || index === 0}
                aria-label={`Выше: страница ${page}`}
                className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100 disabled:opacity-40"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => onMove(page, 1)}
                disabled={disabled || index === pages.length - 1}
                aria-label={`Ниже: страница ${page}`}
                className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100 disabled:opacity-40"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => onRemove(page)}
                disabled={disabled}
                aria-label={`Удалить: страница ${page}`}
                className="rounded border border-neutral-300 px-2 py-0.5 text-xs text-red-700 hover:bg-red-50 disabled:opacity-40"
              >
                ✕
              </button>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
