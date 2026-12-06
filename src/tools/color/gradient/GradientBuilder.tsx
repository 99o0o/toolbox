import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { clamp } from '@/lib/color/convert'
import {
  gradientCss,
  gradientEndpoints,
  sortedStops,
  type GradientStop,
  type GradientType,
} from '@/lib/color/gradient'
import { downloadCanvas } from '@/lib/download'

const INPUT_CLASS = 'rounded border border-neutral-300 px-2 py-1 text-sm'
const SIZES = [
  { label: '1200 × 630 — обложка', width: 1200, height: 630 },
  { label: '1080 × 1080 — квадрат', width: 1080, height: 1080 },
  { label: '1920 × 1080 — Full HD', width: 1920, height: 1080 },
  { label: '800 × 600 — превью', width: 800, height: 600 },
]
const MAX_STOPS = 6

export default function GradientBuilder() {
  const [gradientType, setGradientType] = useState<GradientType>('linear')
  const [angle, setAngle] = useState(135)
  const [stops, setStops] = useState<GradientStop[]>([
    { color: '#FF7A18', position: 0 },
    { color: '#AF002D', position: 100 },
  ])
  const [sizeIndex, setSizeIndex] = useState(0)

  const css = gradientCss(gradientType, angle, stops)

  const updateStop = (index: number, patch: Partial<GradientStop>) => {
    setStops((prev) =>
      prev.map((stop, position) => (position === index ? { ...stop, ...patch } : stop)),
    )
  }

  const addStop = () => {
    setStops((prev) =>
      prev.length >= MAX_STOPS ? prev : [...prev, { color: '#FFFFFF', position: 50 }],
    )
  }

  const removeStop = (index: number) => {
    setStops((prev) => (prev.length <= 2 ? prev : prev.filter((_, position) => position !== index)))
  }

  const exportPng = () => {
    const size = SIZES[sizeIndex]
    const canvas = document.createElement('canvas')
    canvas.width = size.width
    canvas.height = size.height
    const context = canvas.getContext('2d')
    if (!context) return

    let gradient: CanvasGradient
    if (gradientType === 'linear') {
      const line = gradientEndpoints(angle, size.width, size.height)
      gradient = context.createLinearGradient(line.x0, line.y0, line.x1, line.y1)
    } else {
      gradient = context.createRadialGradient(
        size.width / 2,
        size.height / 2,
        0,
        size.width / 2,
        size.height / 2,
        Math.hypot(size.width, size.height) / 2,
      )
    }

    for (const stop of sortedStops(stops)) {
      gradient.addColorStop(clamp(stop.position / 100, 0, 1), stop.color)
    }
    context.fillStyle = gradient
    context.fillRect(0, 0, size.width, size.height)
    downloadCanvas(canvas, `gradient-${size.width}x${size.height}.png`)
  }

  return (
    <div className="max-w-3xl space-y-4">
      <div
        className="h-48 w-full rounded border border-neutral-300"
        style={{ background: css }}
        aria-label="Предпросмотр градиента"
      />

      <div className="flex flex-wrap items-end gap-3">
        <label className="block text-sm">
          Тип
          <select
            value={gradientType}
            onChange={(event) => setGradientType(event.target.value as GradientType)}
            className={`mt-1 block ${INPUT_CLASS}`}
          >
            <option value="linear">Линейный</option>
            <option value="radial">Радиальный</option>
          </select>
        </label>

        {gradientType === 'linear' ? (
          <label className="block min-w-0 flex-1 text-sm">
            Угол: <span className="font-semibold">{angle}°</span>
            <input
              type="range"
              min={0}
              max={360}
              value={angle}
              onChange={(event) => setAngle(Number(event.target.value))}
              className="mt-1 block w-full accent-neutral-800"
            />
          </label>
        ) : null}
      </div>

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Точки цвета</h2>
          <button
            type="button"
            onClick={addStop}
            disabled={stops.length >= MAX_STOPS}
            className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:text-neutral-400"
          >
            + Точка
          </button>
        </div>

        {stops.map((stop, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="color"
              value={stop.color}
              onChange={(event) => updateStop(index, { color: event.target.value })}
              aria-label={`Цвет точки ${index + 1}`}
              className="h-9 w-12 shrink-0 cursor-pointer rounded border border-neutral-300 bg-white"
            />
            <input
              type="range"
              min={0}
              max={100}
              value={stop.position}
              onChange={(event) => updateStop(index, { position: Number(event.target.value) })}
              aria-label={`Позиция точки ${index + 1}`}
              className="min-w-0 flex-1 accent-neutral-800"
            />
            <span className="w-10 shrink-0 text-right text-xs">{Math.round(stop.position)}%</span>
            <button
              type="button"
              onClick={() => removeStop(index)}
              disabled={stops.length <= 2}
              aria-label={`Удалить точку ${index + 1}`}
              className="shrink-0 rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100 disabled:text-neutral-300"
            >
              ×
            </button>
          </div>
        ))}
      </section>

      <div className="rounded border border-neutral-300 bg-neutral-50 p-2">
        <div className="flex items-start gap-2">
          <code className="min-w-0 flex-1 break-all text-xs">{`background: ${css};`}</code>
          <CopyButton text={`background: ${css};`} label="Копировать" />
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="block text-sm">
          Размер PNG
          <select
            value={sizeIndex}
            onChange={(event) => setSizeIndex(Number(event.target.value))}
            className={`mt-1 block ${INPUT_CLASS}`}
          >
            {SIZES.map((size, index) => (
              <option key={size.label} value={index}>
                {size.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={exportPng}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
        >
          Скачать PNG
        </button>
        <span className="text-xs text-neutral-500">PNG рисуется сразу в нужном размере.</span>
      </div>
    </div>
  )
}
