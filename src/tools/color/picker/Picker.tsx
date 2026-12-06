import { useRef, useState } from 'react'
import CopyButton from '@/components/CopyButton'
import {
  formatCmyk,
  formatCss,
  formatHex,
  formatHsl,
  formatHsv,
  formatLab,
  formatOklch,
  formatRgb,
  formatRgba,
  parseColor,
  readableText,
  type RGBA,
} from '@/lib/color/convert'
import { loadImageCanvas } from '@/lib/color/image'

const INPUT_CLASS = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1'
const LOUPE_SIZE = 132
const LOUPE_REGION = 11
const LOUPE_CELL = LOUPE_SIZE / LOUPE_REGION
const DEFAULT_COLOR: RGBA = { r: 255, g: 87, b: 51, a: 1 }

type EyeDropperResult = { sRGBHex: string }
type EyeDropperApi = { open: () => Promise<EyeDropperResult> }

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export default function Picker() {
  const [color, setColor] = useState<RGBA>(DEFAULT_COLOR)
  const [input, setInput] = useState(formatHex(DEFAULT_COLOR))
  const [hasImage, setHasImage] = useState(false)
  const [error, setError] = useState('')
  const [canEyeDrop] = useState(() => typeof window !== 'undefined' && 'EyeDropper' in window)

  const fullRef = useRef<HTMLCanvasElement | null>(null)
  const previewRef = useRef<HTMLCanvasElement | null>(null)
  const loupeRef = useRef<HTMLCanvasElement | null>(null)

  const applyColor = (next: RGBA) => {
    setColor(next)
    setInput(formatHex(next, next.a))
  }

  const handleInput = (value: string) => {
    setInput(value)
    const parsed = parseColor(value)
    if (parsed) setColor(parsed)
  }

  const drawLoupe = (x: number, y: number) => {
    const full = fullRef.current
    const loupe = loupeRef.current
    if (!full || !loupe || full.width < LOUPE_REGION || full.height < LOUPE_REGION) return
    const context = loupe.getContext('2d')
    if (!context) return

    const half = Math.floor(LOUPE_REGION / 2)
    const sx = clamp(x, half, full.width - half - 1)
    const sy = clamp(y, half, full.height - half - 1)

    context.imageSmoothingEnabled = false
    context.clearRect(0, 0, LOUPE_SIZE, LOUPE_SIZE)
    context.drawImage(
      full,
      sx - half,
      sy - half,
      LOUPE_REGION,
      LOUPE_REGION,
      0,
      0,
      LOUPE_SIZE,
      LOUPE_SIZE,
    )

    const cell = half * LOUPE_CELL
    context.lineWidth = 3
    context.strokeStyle = 'rgba(0, 0, 0, 0.75)'
    context.strokeRect(cell, cell, LOUPE_CELL, LOUPE_CELL)
    context.lineWidth = 1
    context.strokeStyle = 'rgba(255, 255, 255, 0.95)'
    context.strokeRect(cell, cell, LOUPE_CELL, LOUPE_CELL)
  }

  const sampleAt = (clientX: number, clientY: number, commit: boolean) => {
    const preview = previewRef.current
    const full = fullRef.current
    if (!preview || !full) return
    const rect = preview.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const px = clamp((clientX - rect.left) * (preview.width / rect.width), 0, preview.width - 1)
    const py = clamp((clientY - rect.top) * (preview.height / rect.height), 0, preview.height - 1)
    const x = Math.round(px * (full.width / preview.width))
    const y = Math.round(py * (full.height / preview.height))

    drawLoupe(x, y)
    if (!commit) return

    const context = full.getContext('2d', { willReadFrequently: true })
    const pixel = context?.getImageData(x, y, 1, 1).data
    if (pixel) applyColor({ r: pixel[0], g: pixel[1], b: pixel[2], a: 1 })
  }

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setError('')
    try {
      const full = await loadImageCanvas(file, 4096)
      const preview = previewRef.current
      if (!preview) return

      const scale = Math.min(1, 900 / Math.max(full.width, full.height))
      preview.width = Math.max(1, Math.round(full.width * scale))
      preview.height = Math.max(1, Math.round(full.height * scale))
      const context = preview.getContext('2d')
      if (!context) return
      context.imageSmoothingQuality = 'high'
      context.drawImage(full, 0, 0, preview.width, preview.height)

      fullRef.current = full
      setHasImage(true)
    } catch {
      setError('Не удалось открыть файл. Нужна картинка PNG, JPG или WEBP.')
    }
  }

  const eyeDrop = async () => {
    const Ctor = (window as unknown as { EyeDropper?: new () => EyeDropperApi }).EyeDropper
    if (!Ctor) return
    try {
      const result = await new Ctor().open()
      const parsed = parseColor(result.sRGBHex)
      if (parsed) applyColor(parsed)
    } catch {
      // Пользователь закрыл пипетку — ничего не делаем.
    }
  }

  const hex = formatHex(color, color.a)
  const rows = [
    { label: 'HEX', value: hex },
    { label: 'RGB', value: formatRgb(color) },
    { label: 'RGBA', value: formatRgba(color) },
    { label: 'HSL', value: formatHsl(color) },
    { label: 'HSV', value: formatHsv(color) },
    { label: 'CMYK', value: formatCmyk(color) },
    { label: 'OKLCH', value: formatOklch(color) },
    { label: 'LAB', value: formatLab(color) },
    { label: 'CSS', value: formatCss(color) },
  ]

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div
          aria-label={`Выбранный цвет ${hex}`}
          className="h-20 w-20 rounded border border-neutral-300"
          style={{ background: hex, color: readableText(color) }}
        />
        <label className="block min-w-0 flex-1 text-sm">
          Цвет
          <input
            value={input}
            onChange={(event) => handleInput(event.target.value)}
            placeholder="#FF5733 или rgb(255, 87, 51)"
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm">
          Выбрать
          <input
            type="color"
            value={formatHex(color, 1)}
            onChange={(event) => {
              const parsed = parseColor(event.target.value)
              if (parsed) applyColor(parsed)
            }}
            className="mt-1 block h-9 w-14 cursor-pointer rounded border border-neutral-300 bg-white"
          />
        </label>
        <button
          type="button"
          onClick={eyeDrop}
          disabled={!canEyeDrop}
          title={canEyeDrop ? 'Взять цвет из любой точки экрана' : 'Браузер не поддерживает системную пипетку'}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:text-neutral-400"
        >
          Пипетка с экрана
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="cursor-pointer rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100">
          Загрузить фото
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
        </label>
        <span className="text-xs text-neutral-500">
          {canEyeDrop
            ? 'Или возьмите цвет с экрана. По фото можно вести курсором с лупой.'
            : 'Системной пипетки в этом браузере нет — загрузите фото или введите код цвета.'}
        </span>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      <div className={hasImage ? 'grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]' : 'hidden'}>
        <canvas
          ref={previewRef}
          onPointerMove={(event) => sampleAt(event.clientX, event.clientY, event.buttons === 1)}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            sampleAt(event.clientX, event.clientY, true)
          }}
          onPointerUp={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.releasePointerCapture(event.pointerId)
            }
          }}
          className="w-full max-w-full touch-none cursor-crosshair rounded border border-neutral-300"
        />
        <div>
          <canvas
            ref={loupeRef}
            width={LOUPE_SIZE}
            height={LOUPE_SIZE}
            className="rounded border border-neutral-300"
          />
          <p className="mt-1 text-xs text-neutral-500">Лупа 12×, щелчок — взять цвет</p>
        </div>
      </div>

      <div className="divide-y divide-neutral-200 rounded border border-neutral-300">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-2 px-2 py-1.5">
            <span className="w-14 shrink-0 text-xs text-neutral-500">{row.label}</span>
            <code className="min-w-0 flex-1 break-all text-xs">{row.value}</code>
            <CopyButton text={row.value} label="Копировать" />
          </div>
        ))}
      </div>
    </div>
  )
}
