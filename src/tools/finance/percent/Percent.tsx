import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber, formatPercent, parseNumber } from '@/lib/format'
import { addPercent, percentOf, shareOf, subtractPercent, type PercentMode } from './percent'

const MODES: { id: PercentMode; label: string }[] = [
  { id: 'of', label: 'X% от A' },
  { id: 'share', label: 'A от B в %' },
  { id: 'plus', label: 'A плюс X%' },
  { id: 'minus', label: 'A минус X%' },
]

const FIELD_LABELS: Record<PercentMode, { a: string; b: string }> = {
  of: { a: 'Число A', b: 'Процент X, %' },
  share: { a: 'Часть A', b: 'Целое B' },
  plus: { a: 'Число A', b: 'Процент X, %' },
  minus: { a: 'Число A', b: 'Процент X, %' },
}

export default function Percent() {
  const [mode, setMode] = useState<PercentMode>('of')
  const [aInput, setAInput] = useState('')
  const [bInput, setBInput] = useState('')

  const a = parseNumber(aInput)
  const b = parseNumber(bInput)

  let result: string
  switch (mode) {
    case 'share':
      result = formatPercent(shareOf(a, b))
      break
    case 'plus':
      result = formatNumber(addPercent(a, b))
      break
    case 'minus':
      result = formatNumber(subtractPercent(a, b))
      break
    default:
      result = formatNumber(percentOf(a, b))
  }

  const labels = FIELD_LABELS[mode]
  const valid = result !== '—'

  return (
    <div className="max-w-xl space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Режим расчёта">
        {MODES.map((item) => {
          const active = mode === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              aria-pressed={active}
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
        <label className="block text-sm">
          {labels.a}
          <input
            inputMode="decimal"
            value={aInput}
            onChange={(event) => setAInput(event.target.value)}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          {labels.b}
          <input
            inputMode="decimal"
            value={bInput}
            onChange={(event) => setBInput(event.target.value)}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
      </div>

      <div aria-live="polite" className="rounded border border-neutral-300 p-3">
        <div className="text-sm text-neutral-600">Результат</div>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-lg font-semibold break-all">{result}</span>
          {valid ? <CopyButton text={result} /> : null}
        </div>
      </div>
    </div>
  )
}
