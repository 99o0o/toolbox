import { useState } from 'react'
import ColorChip from '@/components/ColorChip'
import CopyButton from '@/components/CopyButton'
import { formatHex, parseColor } from '@/lib/color/convert'
import { allHarmonies, tintsAndShades } from '@/lib/color/harmony'

const INPUT_CLASS = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1'
const DEFAULT = '#3B82F6'

export default function Shades() {
  const [input, setInput] = useState(DEFAULT)
  const [hex, setHex] = useState(DEFAULT)

  const parsed = parseColor(hex)
  const shades = tintsAndShades(hex, 5)
  const harmonies = allHarmonies(hex)

  const handleInput = (value: string) => {
    setInput(value)
    const next = parseColor(value)
    if (next) setHex(formatHex(next))
  }

  const pick = (value: string) => {
    const next = parseColor(value)
    if (!next) return
    const normalized = formatHex(next)
    setHex(normalized)
    setInput(normalized)
  }

  const allColors = Array.from(
    new Set([hex, ...shades.tints, ...shades.shades, ...harmonies.flatMap((item) => item.colors)]),
  )

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div
          className="h-16 w-16 rounded border border-neutral-300"
          style={{ background: parsed ? formatHex(parsed) : 'transparent' }}
        />
        <label className="block min-w-0 flex-1 text-sm">
          Базовый цвет
          <input
            value={input}
            onChange={(event) => handleInput(event.target.value)}
            placeholder="#3B82F6 или blue"
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm">
          Выбрать
          <input
            type="color"
            value={parsed ? formatHex(parsed, 1) : DEFAULT}
            onChange={(event) => pick(event.target.value)}
            className="mt-1 block h-9 w-14 cursor-pointer rounded border border-neutral-300 bg-white"
          />
        </label>
      </div>

      <p className="text-xs text-neutral-500">
        Щелчок по образцу делает его базовым и копирует код. Светлые и тёмные ступени считаются
        смешением с белым и чёрным, сочетания — сдвигом оттенка по кругу.
      </p>

      <section>
        <h2 className="text-sm font-semibold">Светлее</h2>
        <div className="mt-1 grid grid-cols-5 gap-1">
          {shades.tints.map((color) => (
            <ColorChip key={`tint-${color}`} hex={color} onPick={pick} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold">Темнее</h2>
        <div className="mt-1 grid grid-cols-5 gap-1">
          {shades.shades.map((color) => (
            <ColorChip key={`shade-${color}`} hex={color} onPick={pick} />
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Сочетания</h2>
        {harmonies.map((harmony) => (
          <div key={harmony.id}>
            <div className="text-xs text-neutral-600">{harmony.title}</div>
            <div
              className="mt-1 grid gap-1"
              style={{ gridTemplateColumns: `repeat(${harmony.colors.length}, minmax(0, 1fr))` }}
            >
              {harmony.colors.map((color, index) => (
                <ColorChip key={`${harmony.id}-${color}-${index}`} hex={color} onPick={pick} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap gap-2">
        <CopyButton text={allColors.join(', ')} label="Скопировать все HEX" />
        <CopyButton
          text={[`--base: ${hex};`, ...allColors.filter((color) => color !== hex).map((color, index) => `--color-${index + 1}: ${color};`)].join('\n')}
          label="Скопировать CSS"
        />
      </div>
    </div>
  )
}
