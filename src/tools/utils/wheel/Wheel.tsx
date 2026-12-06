import { useState } from 'react'
import { formatNumber } from '@/lib/format'
import { pickRandom } from '@/lib/utils/wheel'

export default function Wheel() {
  const [text, setText] = useState('')
  const [picked, setPicked] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [removePicked, setRemovePicked] = useState(true)
  const [error, setError] = useState('')

  const items = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  const spin = () => {
    const chosen = pickRandom(items)
    if (!chosen) {
      setError('Добавьте хотя бы один вариант')
      return
    }
    setError('')
    setPicked(chosen)
    setHistory((prev) => [chosen, ...prev].slice(0, 20))
    if (removePicked) {
      let removed = false
      const next = text
        .split('\n')
        .filter((line) => {
          if (!removed && line.trim() === chosen) {
            removed = true
            return false
          }
          return true
        })
        .join('\n')
      setText(next)
    }
  }

  return (
    <div className="max-w-2xl space-y-4">
      <label className="block text-sm">
        <span className="text-neutral-600">Варианты, по одному в строке</span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={8}
          placeholder={'Пицца\nСуши\nБургеры'}
          className="mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="text-neutral-600">Вариантов: {formatNumber(items.length, 0)}</span>
        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={removePicked}
            onChange={(event) => setRemovePicked(event.target.checked)}
          />
          Убирать выбранное
        </label>
        <button
          type="button"
          onClick={spin}
          disabled={!items.length}
          className="rounded bg-neutral-900 px-4 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:opacity-40"
        >
          Выбрать
        </button>
        <button
          type="button"
          onClick={() => {
            setPicked('')
            setHistory([])
            setError('')
          }}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
        >
          Сбросить историю
        </button>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="rounded border border-neutral-300 p-4 text-center">
        <p className="text-xs text-neutral-500">Выбор</p>
        <p className="mt-1 text-2xl font-semibold break-words">{picked || '—'}</p>
        {!items.length && picked ? (
          <p className="mt-1 text-sm text-neutral-600">Список опустел — добавьте варианты заново.</p>
        ) : null}
      </div>

      {history.length ? (
        <div>
          <p className="mb-1 text-sm text-neutral-600">История</p>
          <ol className="space-y-1 text-sm">
            {history.map((item, index) => (
              <li key={`${item}-${index}`} className="rounded px-2 py-1 odd:bg-neutral-50">
                {formatNumber(index + 1, 0)}. {item}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <p className="text-xs text-neutral-500">
        Без анимации и без интернета: выбор случайный, история живёт до перезагрузки.
      </p>
    </div>
  )
}
