import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber } from '@/lib/format'
import { flipLayoutDirection, mapLayout, type LayoutDirection } from '@/lib/text/layout'
import { translit, type TranslitDirection, type TranslitScheme } from '@/lib/text/translit'

type Mode = 'layout' | 'translit'

const MODES: { id: Mode; label: string }[] = [
  { id: 'layout', label: 'Раскладка' },
  { id: 'translit', label: 'Транслит' },
]

const SCHEMES: { id: TranslitScheme; label: string }[] = [
  { id: 'gost', label: 'ГОСТ 7.79-2000' },
  { id: 'simple', label: 'Упрощённая' },
]

const DIRECTIONS: { id: TranslitDirection; label: string }[] = [
  { id: 'ru-lat', label: 'RU → LAT' },
  { id: 'lat-ru', label: 'LAT → RU' },
]

const INPUT = 'mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2'

function layoutLabel(direction: LayoutDirection): string {
  return direction === 'ru-en' ? 'ЙЦУКЕН → QWERTY' : 'QWERTY → ЙЦУКЕН'
}

export default function LayoutTranslit() {
  const [mode, setMode] = useState<Mode>('layout')
  const [text, setText] = useState('')
  const [layoutDirection, setLayoutDirection] = useState<LayoutDirection>('en-ru')
  const [translitDirection, setTranslitDirection] = useState<TranslitDirection>('ru-lat')
  const [scheme, setScheme] = useState<TranslitScheme>('gost')

  const result =
    mode === 'layout'
      ? mapLayout(text, layoutDirection)
      : translit(text, scheme, translitDirection)

  const placeholder =
    mode === 'layout'
      ? layoutDirection === 'en-ru'
        ? 'ghbdtn'
        : 'руддщ'
      : translitDirection === 'ru-lat'
        ? 'Привет, мир!'
        : 'Privet, mir!'

  return (
    <div className="max-w-5xl space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Режим">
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

      {mode === 'layout' ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            onClick={() => setLayoutDirection((prev) => flipLayoutDirection(prev))}
            className="rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-white"
          >
            {layoutLabel(layoutDirection)}
          </button>
          <span className="text-neutral-600">Нажмите, чтобы сменить направление.</span>
        </div>
      ) : (
        <div className="flex flex-wrap items-end gap-3 text-sm">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Направление транслита">
            {DIRECTIONS.map((item) => {
              const active = translitDirection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTranslitDirection(item.id)}
                  className={
                    active
                      ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-white'
                      : 'rounded border border-neutral-300 px-3 py-1 hover:bg-neutral-100'
                  }
                >
                  {item.label}
                </button>
              )
            })}
          </div>
          <label className="block">
            <span className="text-neutral-600">Схема</span>
            <select
              value={scheme}
              onChange={(event) => setScheme(event.target.value as TranslitScheme)}
              className="mt-1 block rounded border border-neutral-300 px-2 py-1"
            >
              {SCHEMES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-2">
        <label className="block min-w-0 text-sm">
          <span className="text-neutral-600">Исходный текст</span>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={10}
            placeholder={placeholder}
            className={INPUT}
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
            rows={10}
            placeholder="Здесь появится результат"
            className={`${INPUT} bg-neutral-50`}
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
          onClick={() => setText('')}
          disabled={!text}
          className="rounded border border-neutral-300 px-2 py-0.5 text-xs text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
        >
          Очистить
        </button>
      </div>

      <p className="text-xs text-neutral-500">
        {mode === 'layout'
          ? 'Пример: ghbdtn → привет, руддщ → hello. Цифры и знаки не меняются.'
          : 'Пример: Привет, мир! → Privet, mir!. ГОСТ использует диграфы, упрощённая схема — привычные сочетания.'}
      </p>
    </div>
  )
}
