import { formatFileSize, parseNumber } from '@/lib/format'
import type { ImageFormat } from '@/lib/image/load'

type ExportPanelProps = {
  format: ImageFormat
  onFormat: (format: ImageFormat) => void
  quality: number
  onQuality: (quality: number) => void
  width: number
  height: number
  onWidth: (width: number) => void
  onHeight: (height: number) => void
  keepRatio: boolean
  onKeepRatio: (value: boolean) => void
  onResetSize: () => void
  onScale: (scale: number) => void
  circle: boolean
  estimatedSize: number | null
  estimating: boolean
  onExport: () => void
}

const INPUT_CLASS = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm'

export default function ExportPanel({
  format,
  onFormat,
  quality,
  onQuality,
  width,
  height,
  onWidth,
  onHeight,
  keepRatio,
  onKeepRatio,
  onResetSize,
  onScale,
  circle,
  estimatedSize,
  estimating,
  onExport,
}: ExportPanelProps) {
  const lossy = format !== 'image/png'

  const changeNumber = (value: string, apply: (next: number) => void) => {
    const parsed = parseNumber(value)
    if (Number.isFinite(parsed) && parsed > 0) apply(Math.round(parsed))
  }

  return (
    <section className="space-y-3 rounded border border-neutral-300 p-3">
      <h2 className="text-sm font-semibold">Размер и файл</h2>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block text-sm">
          Ширина, px
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={width}
            onChange={(event) => changeNumber(event.target.value, onWidth)}
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm">
          Высота, px
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={height}
            onChange={(event) => changeNumber(event.target.value, onHeight)}
            className={INPUT_CLASS}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={keepRatio}
            onChange={(event) => onKeepRatio(event.target.checked)}
          />
          Сохранять пропорции
        </label>
        <button
          type="button"
          onClick={onResetSize}
          className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100"
        >
          Сбросить к кадру
        </button>
        {[100, 75, 50, 25].map((percent) => (
          <button
            key={percent}
            type="button"
            onClick={() => onScale(percent / 100)}
            className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100"
          >
            {percent}%
          </button>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block text-sm">
          Формат
          <select
            value={format}
            onChange={(event) => onFormat(event.target.value as ImageFormat)}
            disabled={circle}
            className={INPUT_CLASS}
          >
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG</option>
            <option value="image/webp">WEBP</option>
          </select>
          {circle ? (
            <span className="mt-1 block text-xs text-neutral-500">
              Круг сохраняется в PNG с прозрачными углами.
            </span>
          ) : null}
        </label>

        {lossy ? (
          <label className="block text-sm">
            Качество: <span className="font-semibold">{Math.round(quality * 100)}%</span>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={Math.round(quality * 100)}
              onChange={(event) => onQuality(Number(event.target.value) / 100)}
              className="mt-1 block w-full accent-neutral-800"
            />
          </label>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onExport}
          className="rounded border border-neutral-400 bg-neutral-100 px-3 py-1.5 text-sm font-medium hover:bg-neutral-200"
        >
          Скачать
        </button>
        <span className="text-xs text-neutral-500">
          {estimating ? 'Считаю вес…' : estimatedSize ? `Вес: ${formatFileSize(estimatedSize)}` : '—'}
        </span>
      </div>
      <p className="text-xs text-neutral-500">
        Экспорт рисует полное разрешение и не переносит метаданные. Ориентация камеры уже учтена.
      </p>
    </section>
  )
}
