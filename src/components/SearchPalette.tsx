import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchTools } from '@/registry/tools'

type SearchPaletteProps = {
  open: boolean
  onClose: () => void
}

export default function SearchPalette({ open, onClose }: SearchPaletteProps) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const results = searchTools(query)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [query])

  if (!open) return null

  const openTool = (id: string) => {
    onClose()
    navigate(`/tool/${id}`)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => (results.length ? (index + 1) % results.length : 0))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) => (results.length ? (index - 1 + results.length) % results.length : 0))
      return
    }
    if (event.key === 'Enter') {
      const tool = results[active]
      if (tool) {
        event.preventDefault()
        openTool(tool.id)
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-20 flex items-start justify-center bg-black/30 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Поиск инструментов"
        className="w-full max-w-lg rounded border border-neutral-400 bg-white"
        onKeyDown={onKeyDown}
      >
        <div className="border-b border-neutral-300 p-2">
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Название, описание, тег…"
            aria-label="Поисковый запрос"
            className="w-full rounded border border-neutral-300 px-2 py-1 text-sm outline-none"
          />
        </div>
        <ul className="max-h-80 overflow-y-auto p-1 text-sm">
          {results.length === 0 ? (
            <li className="px-2 py-1 text-neutral-500">Ничего не найдено</li>
          ) : (
            results.map((tool, index) => (
              <li key={tool.id}>
                <button
                  type="button"
                  onClick={() => openTool(tool.id)}
                  onMouseEnter={() => setActive(index)}
                  className={`block w-full rounded px-2 py-1 text-left ${
                    index === active ? 'bg-neutral-200' : ''
                  }`}
                >
                  <span className="font-medium">{tool.title}</span>
                  <span className="block text-neutral-600 break-words">{tool.description}</span>
                </button>
              </li>
            ))
          )}
        </ul>
        <p className="border-t border-neutral-300 px-2 py-1 text-xs text-neutral-500">
          ↑ ↓ выбрать · Enter открыть · Esc закрыть
        </p>
      </div>
    </div>
  )
}
