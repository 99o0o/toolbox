import { useState } from 'react'
import { clampFrequency, formatFrequency } from '@/lib/audio/tone'
import { parseNumber } from '@/lib/format'
import useTone from './useTone'

const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'
const PRIMARY =
  'rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50'
const INPUT_CLASS = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1'

export default function FrequencyGenerator() {
  const {
    frequency,
    volume,
    running,
    error,
    presets,
    minFrequency,
    maxFrequency,
    start,
    stop,
    changeFrequency,
    changeVolume,
  } = useTone()
  const [text, setText] = useState(String(frequency))

  const applyNumber = (value: number) => {
    const next = clampFrequency(value)
    changeFrequency(next)
    setText(String(Math.round(next)))
  }

  const applyText = (value: string) => {
    setText(value)
    const parsed = parseNumber(value)
    if (Number.isFinite(parsed)) changeFrequency(parsed)
  }

  return (
    <div className="max-w-xl space-y-4">
      <div className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
        Громкий тон и долгое прослушивание вредят слуху. Начните с малой громкости,
        не держите генератор у уха и делайте паузы.
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Частота, Гц
          <input
            type="number"
            inputMode="numeric"
            min={minFrequency}
            max={maxFrequency}
            value={text}
            onChange={(event) => applyText(event.target.value)}
            onBlur={() => setText(String(Math.round(frequency)))}
            className={INPUT_CLASS}
          />
        </label>
        <div className="text-sm">
          Сейчас
          <div className="mt-1 rounded border border-neutral-200 px-2 py-1 text-lg font-semibold tabular-nums">
            {formatFrequency(frequency)}
          </div>
        </div>
      </div>

      <input
        type="range"
        min={minFrequency}
        max={maxFrequency}
        step={1}
        value={frequency}
        onChange={(event) => applyNumber(Number(event.target.value))}
        aria-label="Частота"
        className="block w-full"
      />

      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-pressed={frequency === preset}
            onClick={() => applyNumber(preset)}
            className={frequency === preset ? PRIMARY : BUTTON}
          >
            {formatFrequency(preset)}
          </button>
        ))}
      </div>

      <label className="block text-sm">
        Громкость: {volume}%
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={volume}
          onChange={(event) => changeVolume(Number(event.target.value))}
          className="mt-1 block w-full"
        />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        {running ? (
          <button type="button" className={BUTTON} onClick={stop}>
            Остановить
          </button>
        ) : (
          <button type="button" className={PRIMARY} onClick={() => void start()}>
            Включить синус
          </button>
        )}
        <span className="text-sm text-neutral-600">{running ? 'Звук включён' : 'Тишина'}</span>
      </div>

      {error ? (
        <p role="alert" className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  )
}
