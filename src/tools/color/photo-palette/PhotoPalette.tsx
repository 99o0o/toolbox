import { useEffect, useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber } from '@/lib/format'
import { canvasPixels, loadImageCanvas } from '@/lib/color/image'
import { extractPalette, samplePixels, type PaletteColor } from '@/lib/color/palette'
import type { RGB } from '@/lib/color/convert'

const INPUT_CLASS = 'w-full accent-neutral-800'

export default function PhotoPalette() {
  const [samples, setSamples] = useState<RGB[]>([])
  const [colors, setColors] = useState<PaletteColor[]>([])
  const [count, setCount] = useState(6)
  const [previewUrl, setPreviewUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  useEffect(() => {
    if (samples.length > 0) setColors(extractPalette(samples, count))
  }, [samples, count])

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const canvas = await loadImageCanvas(file, 640)
      const pixels = samplePixels(canvasPixels(canvas).data, 20000)
      setSamples(pixels)
      setPreviewUrl(URL.createObjectURL(file))
    } catch {
      setError('Не удалось открыть файл. Нужна картинка PNG, JPG или WEBP.')
    } finally {
      setBusy(false)
    }
  }

  const hexList = colors.map((color) => color.hex).join(', ')
  const cssVariables = [':root {', ...colors.map((color, index) => `  --palette-${index + 1}: ${color.hex};`), '}'].join(
    '\n',
  )

  return (
    <div className="max-w-3xl space-y-4">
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
          Фото уменьшается до 640 px перед разбором — 12 МП не подвесят вкладку.
        </span>
      </div>

      {busy ? <p className="text-sm text-neutral-600">Разбираю фото…</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {previewUrl ? (
        <img
          src={previewUrl}
          alt="Загруженное фото"
          className="max-h-64 w-auto max-w-full rounded border border-neutral-300 object-contain"
        />
      ) : null}

      {colors.length > 0 ? (
        <>
          <label className="block max-w-xs text-sm">
            Сколько цветов: <span className="font-semibold">{count}</span>
            <input
              type="range"
              min={3}
              max={10}
              value={count}
              onChange={(event) => setCount(Number(event.target.value))}
              className={INPUT_CLASS}
            />
          </label>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {colors.map((color) => (
              <div key={color.hex} className="overflow-hidden rounded border border-neutral-300">
                <div className="h-16 w-full" style={{ background: color.hex }} />
                <div className="space-y-1 p-2">
                  <div className="text-sm font-semibold">{color.hex}</div>
                  <div className="text-xs text-neutral-500">
                    {formatNumber(color.share * 100, 1)}% пикселей
                  </div>
                  <CopyButton text={color.hex} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <CopyButton text={hexList} label="Скопировать все HEX" />
            <CopyButton text={cssVariables} label="Скопировать CSS-переменные" />
          </div>
        </>
      ) : (
        <p className="text-sm text-neutral-500">
          Загрузите фото — покажу основные цвета и их долю. Работает локально, никуда не отправляется.
        </p>
      )}
    </div>
  )
}
