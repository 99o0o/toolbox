import { useState } from 'react'
import NumberField from '@/components/NumberField'
import { formatNumber, formatPercent, parseNumber } from '@/lib/format'
import { compareScreens, pixelPitchMm, screenPpi, type ScreenSpec } from '@/lib/devices/ppi'

type Fields = { diagonal: string; width: string; height: string }

function toSpec(fields: Fields): ScreenSpec {
  return {
    diagonalIn: parseNumber(fields.diagonal),
    widthPx: parseNumber(fields.width),
    heightPx: parseNumber(fields.height),
  }
}

function ScreenBlock({
  title,
  fields,
  onChange,
}: {
  title: string
  fields: Fields
  onChange: (fields: Fields) => void
}) {
  const spec = toSpec(fields)
  const ppi = screenPpi(spec)
  const pitch = pixelPitchMm(spec)
  return (
    <div className="rounded border border-neutral-300 p-3">
      <p className="text-sm font-medium">{title}</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <NumberField
          label="Диагональ, ″"
          value={fields.diagonal}
          onChange={(diagonal) => onChange({ ...fields, diagonal })}
          step="0.1"
        />
        <NumberField
          label="Ширина, px"
          value={fields.width}
          onChange={(width) => onChange({ ...fields, width })}
        />
        <NumberField
          label="Высота, px"
          value={fields.height}
          onChange={(height) => onChange({ ...fields, height })}
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <span>PPI: {formatNumber(ppi, 1)}</span>
        <span>Пиксель: {formatNumber(pitch, 3)} мм</span>
      </div>
    </div>
  )
}

export default function PpiCompare() {
  const [first, setFirst] = useState<Fields>({ diagonal: '24', width: '1920', height: '1080' })
  const [second, setSecond] = useState<Fields>({ diagonal: '27', width: '2560', height: '1440' })
  const comparison = compareScreens(toSpec(first), toSpec(second))
  const valid = Number.isFinite(comparison.firstPpi) && Number.isFinite(comparison.secondPpi)

  const verdict =
    !valid
      ? '—'
      : comparison.sharper === 'equal'
        ? 'Экраны одинаковые'
        : comparison.sharper === 'first'
          ? 'Первый экран резче'
          : 'Второй экран резче'

  return (
    <div className="max-w-3xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <ScreenBlock title="Экран 1" fields={first} onChange={setFirst} />
        <ScreenBlock title="Экран 2" fields={second} onChange={setSecond} />
      </div>

      <div className="rounded border border-neutral-300 p-3">
        <p className="text-xs text-neutral-500">Разница</p>
        <p className="text-lg font-semibold">{verdict}</p>
        <p className="mt-1 text-sm text-neutral-700">
          {valid ? `На ${formatPercent(comparison.differencePercent / 100, 1)} больше пикселей на дюйм.` : 'Введите размеры обоих экранов.'}
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          Чем больше PPI, тем мельче пиксель и резче картинка. Для стола обычно достаточно 110–140 PPI.
        </p>
      </div>
    </div>
  )
}
