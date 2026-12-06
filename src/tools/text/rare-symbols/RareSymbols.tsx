import { useEffect, useRef, useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber } from '@/lib/format'
import { SYMBOL_CATEGORIES, searchSymbols, symbolCode } from '@/data/symbols'

export default function RareSymbols() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [copied, setCopied] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current !== null) clearTimeout(timer.current)
    }
  }, [])

  const items = searchSymbols(query, category)
  const allText = items.map((item) => item.char).join(' ')

  const copy = async (char: string) => {
    try {
      await navigator.clipboard.writeText(char)
      setCopied(char)
      if (timer.current !== null) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(''), 1500)
    } catch {
      // Буфер обмена может быть недоступен — ничего не ломаем.
    }
  }

  return (
    <div className="max-w-5xl space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block min-w-0 flex-1 text-sm">
          <span className="text-neutral-600">Поиск по символу или названию</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="стрелка, рубль, U+2190"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <span className="text-sm text-neutral-600">
          Найдено: {formatNumber(items.length, 0)}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 text-sm" role="group" aria-label="Категория">
        <button
          type="button"
          aria-pressed={category === 'all'}
          onClick={() => setCategory('all')}
          className={
            category === 'all'
              ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-white'
              : 'rounded border border-neutral-300 px-3 py-1 hover:bg-neutral-100'
          }
        >
          Все
        </button>
        {SYMBOL_CATEGORIES.map((item) => {
          const active = category === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(item.id)}
              className={
                active
                  ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-white'
                  : 'rounded border border-neutral-300 px-3 py-1 hover:bg-neutral-100'
              }
            >
              {item.title}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <CopyButton text={allText} label="Скопировать всё" />
        <span className="text-xs text-neutral-500">
          {copied ? `Скопировано: ${copied}` : 'Нажмите на символ, чтобы скопировать.'}
        </span>
      </div>

      {items.length ? (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
          {items.map((item) => (
            <button
              key={`${item.char}-${item.name}`}
              type="button"
              title={item.name}
              aria-label={`${item.name}, ${symbolCode(item.char)}`}
              onClick={() => copy(item.char)}
              className="flex min-w-0 flex-col items-center rounded border border-neutral-300 px-1 py-2 hover:bg-neutral-100"
            >
              <span className="text-2xl leading-none">{item.char}</span>
              <span className="mt-1 text-[10px] text-neutral-500">{symbolCode(item.char)}</span>
              <span className="w-full truncate text-[10px] text-neutral-500">{item.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-neutral-500">Ничего не найдено. Попробуйте другое слово.</p>
      )}
    </div>
  )
}
