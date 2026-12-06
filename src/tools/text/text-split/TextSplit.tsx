import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber, parseNumber } from '@/lib/format'
import {
  joinParts,
  numberParts,
  parseDelimiter,
  splitByDelimiter,
  splitByLength,
} from '@/lib/text/split'

type Mode = 'length' | 'delimiter'

const INPUT = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1'

const MODES: { id: Mode; label: string }[] = [
  { id: 'length', label: 'По длине' },
  { id: 'delimiter', label: 'По разделителю' },
]

export default function TextSplit() {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<Mode>('length')
  const [lengthInput, setLengthInput] = useState('1000')
  const [delimiterInput, setDelimiterInput] = useState('\\n\\n')
  const [trim, setTrim] = useState(true)
  const [dropEmpty, setDropEmpty] = useState(true)
  const [numbered, setNumbered] = useState(true)

  const parts =
    mode === 'length'
      ? splitByLength(text, parseNumber(lengthInput))
      : splitByDelimiter(text, parseDelimiter(delimiterInput), { trim, dropEmpty })
  const shown = numbered ? numberParts(parts) : parts

  return (
    <div className="max-w-4xl space-y-4">
      <label className="block text-sm">
        <span className="text-neutral-600">Текст</span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={8}
          placeholder="Вставьте текст для нарезки"
          className="mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2"
        />
      </label>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Способ нарезки">
        {MODES.map((item) => {
          const active = mode === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(item.id)}
              className={
                active
                  ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white'
                  : 'rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100'
              }
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {mode === 'length' ? (
          <label className="block text-sm">
            Длина части, символов
            <input
              inputMode="numeric"
              value={lengthInput}
              onChange={(event) => setLengthInput(event.target.value)}
              className={INPUT}
            />
          </label>
        ) : (
          <>
            <label className="block text-sm">
              Разделитель
              <input
                value={delimiterInput}
                onChange={(event) => setDelimiterInput(event.target.value)}
                placeholder="\\n\\n"
                className={INPUT}
              />
            </label>
            <div className="flex flex-wrap items-end gap-x-4 gap-y-2 text-sm sm:col-span-1">
              <label className="flex items-center gap-1">
                <input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} />
                Обрезать пробелы
              </label>
              <label className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={dropEmpty}
                  onChange={(e) => setDropEmpty(e.target.checked)}
                />
                Убрать пустые
              </label>
            </div>
          </>
        )}
        <label className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            checked={numbered}
            onChange={(event) => setNumbered(event.target.checked)}
          />
          Нумеровать части
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-neutral-600">
          Частей: {formatNumber(parts.length, 0)}
        </span>
        <CopyButton text={joinParts(shown)} label="Скопировать все" />
        <button
          type="button"
          onClick={() => setText('')}
          disabled={!text}
          className="rounded border border-neutral-300 px-2 py-0.5 text-xs text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
        >
          Очистить
        </button>
      </div>

      {parts.length ? (
        <ol className="space-y-2">
          {parts.map((part, index) => (
            <li key={index} className="rounded border border-neutral-300 p-2">
              <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-neutral-600">
                <span className="font-semibold">Часть {formatNumber(index + 1, 0)}</span>
                <span>{formatNumber(Array.from(part).length, 0)} симв.</span>
                <CopyButton text={shown[index]} />
              </div>
              <pre className="max-h-60 overflow-auto text-sm whitespace-pre-wrap break-words">
                {part}
              </pre>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-neutral-500">
          {text ? 'Проверьте длину части или разделитель.' : 'Здесь появятся части текста.'}
        </p>
      )}
    </div>
  )
}
