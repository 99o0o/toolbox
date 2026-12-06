import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber, parseNumber } from '@/lib/format'
import { bmi, bmiCategory, healthyRange } from './calc'

const INPUT_CLASS = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1'

export default function Bmi() {
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')

  const weightKg = parseNumber(weight)
  const heightCm = parseNumber(height)

  const value = bmi(weightKg, heightCm)
  const valid = Number.isFinite(value)
  const category = bmiCategory(value)
  const range = healthyRange(heightCm)

  const bmiText = valid ? formatNumber(value, 1) : '—'
  const rangeText = Number.isFinite(range.min)
    ? `${formatNumber(range.min, 1)}–${formatNumber(range.max, 1)} кг`
    : '—'
  const summary = valid ? `ИМТ ${bmiText} — ${category}, здоровый вес ${rangeText}` : '—'

  return (
    <div className="max-w-xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Вес, кг
          <input
            inputMode="decimal"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            placeholder="70"
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm">
          Рост, см
          <input
            inputMode="decimal"
            value={height}
            onChange={(event) => setHeight(event.target.value)}
            placeholder="175"
            className={INPUT_CLASS}
          />
        </label>
      </div>

      <div aria-live="polite" className="rounded border border-neutral-300 p-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <div className="text-sm text-neutral-600">ИМТ</div>
            <div className="text-lg font-semibold break-all">{bmiText}</div>
          </div>
          <div>
            <div className="text-sm text-neutral-600">Категория</div>
            <div className="text-lg font-semibold">{category}</div>
          </div>
          <div>
            <div className="text-sm text-neutral-600">Здоровый вес</div>
            <div className="text-lg font-semibold break-all">{rangeText}</div>
          </div>
        </div>
        {valid ? (
          <div className="mt-3">
            <CopyButton text={summary} />
          </div>
        ) : null}
      </div>
    </div>
  )
}
