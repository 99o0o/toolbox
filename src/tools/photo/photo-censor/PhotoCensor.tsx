import { formatFileSize, formatNumber } from '@/lib/format'
import type { CensorMode } from '@/lib/image/annotate'
import type { ImageFormat } from '@/lib/image/load'
import CensorOverlay from './CensorOverlay'
import useCensor from './useCensor'

const MODES: Array<{ id: CensorMode; label: string }> = [
  { id: 'pixels', label: 'Пиксели' },
  { id: 'blur', label: 'Блюр' },
  { id: 'bar', label: 'Чёрная полоса' },
]

export default function PhotoCensor() {
  const {
    fileName,
    fileSize,
    fullSize,
    loading,
    error,
    loaded,
    rect,
    mode,
    format,
    quality,
    canvasRef,
    setRect,
    setMode,
    setFormat,
    setQuality,
    reset,
    handleFile,
    exportImage,
  } = useCensor()

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="cursor-pointer rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100">
          Загрузить фото
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const next = event.target.files?.[0]
              event.target.value = ''
              void handleFile(next)
            }}
          />
        </label>
        {loaded ? (
          <button
            type="button"
            onClick={reset}
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
          >
            Убрать рамку
          </button>
        ) : null}
        <span className="text-xs text-neutral-500">
          {loading
            ? 'Открываю фото…'
            : fileName
              ? `${fileName} · ${formatNumber(fullSize.width, 0)}×${formatNumber(fullSize.height, 0)} · ${formatFileSize(fileSize)}`
              : 'PNG, JPG или WEBP. Файл не уходит в сеть.'}
        </span>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {loaded ? (
        <>
          <div className="relative w-full overflow-hidden rounded border border-neutral-300 bg-neutral-100">
            <canvas ref={canvasRef} className="block h-auto w-full" />
            <CensorOverlay rect={rect} onChange={setRect} />
          </div>
          <p className="text-xs text-neutral-500">
            Проведите по фото мышью или пальцем — прямоугольник закроет выбранную область.
            Рамка привязана к фото и не уезжает при изменении размера окна.
          </p>

          <div className="flex flex-wrap gap-2">
            {MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`rounded border px-2 py-1 text-xs ${
                  mode === item.id
                    ? 'border-neutral-800 bg-neutral-200'
                    : 'border-neutral-300 hover:bg-neutral-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <section className="space-y-3 rounded border border-neutral-300 p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="block text-sm">
                Формат
                <select
                  value={format}
                  onChange={(event) => setFormat(event.target.value as ImageFormat)}
                  className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm"
                >
                  <option value="image/jpeg">JPEG</option>
                  <option value="image/png">PNG</option>
                </select>
              </label>
              {format !== 'image/png' ? (
                <label className="block text-sm">
                  Качество: <span className="font-semibold">{Math.round(quality * 100)}%</span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={5}
                    value={Math.round(quality * 100)}
                    onChange={(event) => setQuality(Number(event.target.value) / 100)}
                    className="mt-1 block w-full accent-neutral-800"
                  />
                </label>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => void exportImage()}
              disabled={!rect || rect.w < 0.002 || rect.h < 0.002}
              className="rounded border border-neutral-400 bg-neutral-100 px-3 py-1.5 text-sm font-medium hover:bg-neutral-200 disabled:opacity-50"
            >
              Скачать
            </button>
            {!rect ? (
              <span className="ml-2 text-xs text-neutral-500">Сначала выделите область.</span>
            ) : null}
          </section>
        </>
      ) : (
        <p className="text-sm text-neutral-500">
          Загрузите фото и выделите область, которую нужно скрыть: пиксели, размытие или
          чёрная полоса.
        </p>
      )}
    </div>
  )
}
