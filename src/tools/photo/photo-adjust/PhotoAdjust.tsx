import { formatFileSize, formatNumber } from '@/lib/format'
import type { AdjustValues } from '@/lib/image/adjust'
import type { ImageFormat } from '@/lib/image/load'
import usePhotoAdjust from './usePhotoAdjust'

const SLIDERS: Array<{ key: keyof AdjustValues; label: string }> = [
  { key: 'brightness', label: 'Яркость' },
  { key: 'contrast', label: 'Контраст' },
  { key: 'saturation', label: 'Насыщенность' },
  { key: 'temperature', label: 'Температура' },
]

export default function PhotoAdjust() {
  const {
    fileName,
    fileSize,
    fullSize,
    loading,
    error,
    loaded,
    values,
    showOriginal,
    format,
    quality,
    canvasRef,
    setFormat,
    setQuality,
    setShowOriginal,
    updateValue,
    reset,
    handleFile,
    exportImage,
  } = usePhotoAdjust()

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
            Сбросить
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
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOriginal(!showOriginal)}
              className={`rounded border px-3 py-1 text-sm ${
                showOriginal
                  ? 'border-neutral-800 bg-neutral-200'
                  : 'border-neutral-300 hover:bg-neutral-100'
              }`}
            >
              {showOriginal ? 'Показано: до' : 'Показать до'}
            </button>
            <span className="text-xs text-neutral-500">
              Превью считается на уменьшенной копии, экспорт — в полном разрешении.
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {SLIDERS.map((slider) => (
              <label key={slider.key} className="block text-sm">
                {slider.label}:{' '}
                <span className="font-semibold">
                  {values[slider.key] > 0 ? '+' : ''}
                  {formatNumber(values[slider.key], 0)}
                </span>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  step={1}
                  value={values[slider.key]}
                  onChange={(event) => updateValue(slider.key, Number(event.target.value))}
                  className="mt-1 block w-full accent-neutral-800"
                />
              </label>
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
              className="rounded border border-neutral-400 bg-neutral-100 px-3 py-1.5 text-sm font-medium hover:bg-neutral-200"
            >
              Скачать
            </button>
          </section>
        </>
      ) : (
        <p className="text-sm text-neutral-500">
          Загрузите фото и настройте яркость, контраст, насыщенность и температуру. Кнопка
          «Показать до» возвращает исходный вид.
        </p>
      )}
    </div>
  )
}
