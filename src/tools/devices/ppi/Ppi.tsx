import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber, parseNumber } from '@/lib/format'
import { pixelSizeMm, ppi, ppiGrade } from './calc'

const INPUT_CLASS = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1'

export default function Ppi() {
  const [diagonal, setDiagonal] = useState('')
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')

  const d = parseNumber(diagonal)
  const w = parseNumber(width)
  const h = parseNumber(height)

  const density = ppi(w, h, d)
  const pixel = pixelSizeMm(w, h, d)
  const grade = ppiGrade(density)
  const valid = Number.isFinite(density)

  const ppiText = valid ? `${formatNumber(density, 1)} PPI` : '—'
  const pixelText = valid ? `${formatNumber(pixel, 3)} мм` : '—'
  const summary = valid ? `${ppiText}, пиксель ${pixelText}, плотность ${grade}` : '—'

  return (
    <div className="max-w-xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Диагональ, дюймы
          <input
            inputMode="decimal"
            value={diagonal}
            onChange={(event) => setDiagonal(event.target.value)}
            placeholder="24"
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm">
          Ширина, пиксели
          <input
            inputMode="numeric"
            value={width}
            onChange={(event) => setWidth(event.target.value)}
            placeholder="1920"
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm">
          Высота, пиксели
          <input
            inputMode="numeric"
            value={height}
            onChange={(event) => setHeight(event.target.value)}
            placeholder="1080"
            className={INPUT_CLASS}
          />
        </label>
      </div>

      <div aria-live="polite" className="rounded border border-neutral-300 p-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <div className="text-sm text-neutral-600">PPI</div>
            <div className="text-lg font-semibold break-all">{ppiText}</div>
          </div>
          <div>
            <div className="text-sm text-neutral-600">Размер пикселя</div>
            <div className="text-lg font-semibold break-all">{pixelText}</div>
          </div>
          <div>
            <div className="text-sm text-neutral-600">Плотность</div>
            <div className="text-lg font-semibold">{grade}</div>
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
