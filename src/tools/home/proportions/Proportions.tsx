import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import NumberField from '@/components/NumberField'
import { formatNumber, parseNumber } from '@/lib/format'
import { proportionalValue, solveProportion, type ProportionKind } from '@/lib/home/proportions'

type Mode = 'proportion' | ProportionKind

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'proportion', label: 'A : B = C : X', hint: 'Известны три числа, находим четвёртое.' },
  { id: 'direct', label: 'Прямая', hint: 'Больше A — больше B. Например, цена и количество.' },
  { id: 'inverse', label: 'Обратная', hint: 'Больше A — меньше B. Например, скорость и время.' },
]

export default function Proportions() {
  const [mode, setMode] = useState<Mode>('proportion')
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [c, setC] = useState('')

  const first = parseNumber(a)
  const second = parseNumber(b)
  const third = parseNumber(c)
  const result =
    mode === 'proportion'
      ? solveProportion(first, second, third)
      : proportionalValue(first, second, third, mode)
  const ready = [a, b, c].every((value) => value.trim() !== '')
  const text = formatNumber(result, 6)
  const labels =
    mode === 'proportion'
      ? ['A', 'B', 'C']
      : ['A — известно', 'B — известно', 'C — найти']

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Режим пропорции">
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={mode === item.id}
            onClick={() => setMode(item.id)}
            className={
              mode === item.id
                ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white'
                : 'rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100'
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="text-sm text-neutral-600">{MODES.find((item) => item.id === mode)?.hint}</p>

      <div className="grid gap-3 sm:grid-cols-3">
        <NumberField label={labels[0]} value={a} onChange={setA} />
        <NumberField label={labels[1]} value={b} onChange={setB} />
        <NumberField label={labels[2]} value={c} onChange={setC} />
      </div>

      <div className="rounded border border-neutral-300 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-neutral-600">{mode === 'proportion' ? 'X' : 'Ответ'}</span>
          {ready && Number.isFinite(result) ? <CopyButton text={text} /> : null}
        </div>
        <p className="mt-1 text-2xl font-semibold break-all">{ready ? text : '—'}</p>
        {ready && !Number.isFinite(result) ? (
          <p role="alert" className="mt-1 text-sm text-red-700">
            {mode === 'inverse' && third === 0
              ? 'C не может быть нулём для обратной зависимости.'
              : 'A не может быть нулём — на него делим.'}
          </p>
        ) : null}
      </div>

      <p className="text-xs text-neutral-500">
        {mode === 'proportion'
          ? 'X = B × C / A'
          : mode === 'direct'
            ? 'B × C / A'
            : 'B × A / C'}
      </p>
    </div>
  )
}
