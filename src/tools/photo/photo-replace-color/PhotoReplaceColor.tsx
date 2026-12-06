import { formatFileSize, formatNumber, formatPercent } from '@/lib/format'
import type { ImageFormat } from '@/lib/image/load'
import useReplaceColor from './useReplaceColor'

export default function PhotoReplaceColor() {
  const {
    fileName,
    fileSize,
    fullSize,
    previewSize,
    loading,
    error,
    loaded,
    target,
    tolerance,
    replacement,
    matched,
    format,
    quality,
    canvasRef,
    setTolerance,
    setReplacement,
    setFormat,
    setQuality,
    pick,
    reset,
    handleFile,
    exportImage,
    targetHex,
  } = useReplaceColor()

  const total = previewSize.width * previewSize.height
  const share = total > 0 ? matched / total : 0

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
            Сбросить выбор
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
            <canvas
              ref={canvasRef}
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect()
                pick(
                  (event.clientX - rect.left) / rect.width,
                  (event.clientY - rect.top) / rect.height,
                )
              }}
              className="block h-auto w-full cursor-crosshair"
            />
          </div>
          <p className="text-xs text-neutral-500">
            Щёлкните по цвету на фото. Похожие пиксели заменяются на выбранный цвет,
            прозрачность сохраняется.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="text-sm">
              Цвет на фото:{' '}
              {target && targetHex ? (
                <span className="inline-flex items-center gap-2">
                  <span
                    className="inline-block h-5 w-5 rounded border border-neutral-300"
                    style={{ backgroundColor: targetHex }}
                  />
                  <code>{targetHex}</code>
                </span>
              ) : (
                <span className="text-neutral-500">не выбран</span>
              )}
            </div>
            <label className="block text-sm">
              Новый цвет
              <span className="mt-1 flex items-center gap-2">
                <input
                  type="color"
                  value={replacement}
                  onChange={(event) => setReplacement(event.target.value)}
                  className="h-8 w-12 cursor-pointer rounded border border-neutral-300"
                />
                <code className="text-xs text-neutral-500">{replacement}</code>
              </span>
            </label>
          </div>

          <label className="block text-sm">
            Допуск (tolerance): <span className="font-semibold">{formatNumber(tolerance, 0)}</span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={tolerance}
              onChange={(event) => setTolerance(Number(event.target.value))}
              className="mt-1 block w-full accent-neutral-800"
            />
          </label>

          <p className="text-sm">
            Попавших пикселей:{' '}
            <span className="font-semibold">{formatNumber(matched, 0)}</span>
            {target ? ` (${formatPercent(share, 1)} кадра)` : ''}
          </p>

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
              disabled={!target}
              className="rounded border border-neutral-400 bg-neutral-100 px-3 py-1.5 text-sm font-medium hover:bg-neutral-200 disabled:opacity-50"
            >
              Скачать
            </button>
            {!target ? (
              <span className="ml-2 text-xs text-neutral-500">Сначала выберите цвет на фото.</span>
            ) : null}
          </section>
        </>
      ) : (
        <p className="text-sm text-neutral-500">
          Загрузите фото и щёлкните по цвету, который нужно заменить. Допуск задаёт, насколько
          близкие оттенки попадут под замену.
        </p>
      )}
    </div>
  )
}
