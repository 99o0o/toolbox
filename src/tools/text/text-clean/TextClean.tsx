import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber } from '@/lib/format'
import { changeCase, cleanText, type CaseMode, type CleanOptions } from '@/lib/text/clean'

const OPTIONS: { id: keyof CleanOptions; label: string }[] = [
  { id: 'collapseSpaces', label: 'Лишние пробелы' },
  { id: 'removeEmptyLines', label: 'Пустые строки' },
  { id: 'removeDuplicates', label: 'Дубликаты строк' },
  { id: 'removeInvisible', label: 'Невидимые символы' },
]

const CASES: { id: CaseMode; label: string }[] = [
  { id: 'upper', label: 'ВЕРХНИЙ' },
  { id: 'lower', label: 'нижний' },
  { id: 'sentence', label: 'С заглавной' },
  { id: 'title', label: 'Каждое Слово' },
]

const DEFAULT_OPTIONS: CleanOptions = {
  collapseSpaces: true,
  removeEmptyLines: true,
  removeDuplicates: true,
  removeInvisible: true,
}

export default function TextClean() {
  const [text, setText] = useState('')
  const [options, setOptions] = useState<CleanOptions>(DEFAULT_OPTIONS)
  const [caseMode, setCaseMode] = useState<CaseMode | null>(null)

  const cleaned = cleanText(text, options)
  const result = caseMode ? changeCase(cleaned, caseMode) : cleaned

  return (
    <div className="max-w-5xl space-y-4">
      <fieldset className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
        <legend className="mb-1 text-neutral-600">Что убрать</legend>
        {OPTIONS.map((item) => (
          <label key={item.id} className="flex items-center gap-1">
            <input
              type="checkbox"
              checked={options[item.id]}
              onChange={(event) =>
                setOptions((prev) => ({ ...prev, [item.id]: event.target.checked }))
              }
            />
            {item.label}
          </label>
        ))}
      </fieldset>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-neutral-600">Регистр:</span>
        {CASES.map((item) => {
          const active = caseMode === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setCaseMode(active ? null : item.id)}
              className={
                active
                  ? 'rounded border border-neutral-900 bg-neutral-900 px-2 py-0.5 text-white'
                  : 'rounded border border-neutral-300 px-2 py-0.5 hover:bg-neutral-100'
              }
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <label className="block min-w-0 text-sm">
          <span className="text-neutral-600">Исходный текст</span>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={14}
            placeholder="Вставьте текст"
            className="mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2"
          />
          <span className="text-xs text-neutral-500">
            {formatNumber(Array.from(text).length, 0)} симв.
          </span>
        </label>

        <label className="block min-w-0 text-sm">
          <span className="text-neutral-600">Результат</span>
          <textarea
            value={result}
            readOnly
            rows={14}
            placeholder="Здесь появится очищенный текст"
            className="mt-1 block w-full resize-y rounded border border-neutral-300 bg-neutral-50 px-2 py-2"
          />
          <span className="text-xs text-neutral-500">
            {formatNumber(Array.from(result).length, 0)} симв.
          </span>
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <CopyButton text={result} />
        <button
          type="button"
          onClick={() => setText(result)}
          disabled={!text}
          className="rounded border border-neutral-300 px-2 py-0.5 text-xs text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
        >
          Заменить исходный
        </button>
        <button
          type="button"
          onClick={() => {
            setText('')
            setCaseMode(null)
          }}
          disabled={!text}
          className="rounded border border-neutral-300 px-2 py-0.5 text-xs text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
        >
          Сбросить
        </button>
      </div>
    </div>
  )
}
