import { formatFileSize, formatNumber } from '@/lib/format'
import type { ImageFormat } from '@/lib/image/load'
import { WATERMARK_POSITIONS, type WatermarkPosition } from '@/lib/image/watermark'
import useWatermark from './useWatermark'

const GLYPHS: Record<WatermarkPosition, string> = {
  'top-left': '↖',
  'top-center': '↑',
  'top-right': '↗',
  'middle-left': '←',
  center: '•',
  'middle-right': '→',
  'bottom-left': '↙',
  'bottom-center': '↓',
  'bottom-right': '↘',
}

export default function PhotoWatermark() {
  const {
    fileName,
    fileSize,
    fullSize,
    loading,
    error,
    loaded,
    settings,
    markName,
    format,
    quality,
    canvasRef,
    setFormat,
    setQuality,
    updateSettings,
    reset,
    handleFile,
    handleMarkFile,
    clearMark,
    exportImage,
  } = useWatermark()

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
            Сбросить настройки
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
          <div className="w-full overflow-hidden rounded border border-neutral-300 bg-neutral-100">
            <canvas ref={canvasRef} className="block h-auto w-full" />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => updateSettings({ mode: 'text' })}
              className={`rounded border px-3 py-1 text-sm ${
                settings.mode === 'text'
                  ? 'border-neutral-800 bg-neutral-200'
                  : 'border-neutral-300 hover:bg-neutral-100'
              }`}
            >
              Текст
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ mode: 'image' })}
              className={`rounded border px-3 py-1 text-sm ${
                settings.mode === 'image'
                  ? 'border-neutral-800 bg-neutral-200'
                  : 'border-neutral-300 hover:bg-neutral-100'
              }`}
            >
              Картинка
            </button>
          </div>

          {settings.mode === 'text' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                Текст знака
                <input
                  type="text"
                  value={settings.text}
                  maxLength={80}
                  onChange={(event) => updateSettings({ text: event.target.value })}
                  className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm"
                />
              </label>
              <label className="block text-sm">
                Размер: <span className="font-semibold">{settings.textSize}% ширины</span>
                <input
                  type="range"
                  min={2}
                  max={15}
                  step={1}
                  value={settings.textSize}
                  onChange={(event) => updateSettings({ textSize: Number(event.target.value) })}
                  className="mt-1 block w-full accent-neutral-800"
                />
              </label>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="text-sm">
                <span className="mb-1 block">Картинка знака (PNG с прозрачностью)</span>
                <label className="inline-block cursor-pointer rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100">
                  Выбрать файл
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                      const next = event.target.files?.[0]
                      event.target.value = ''
                      void handleMarkFile(next)
                    }}
                  />
                </label>
                {markName ? (
                  <button
                    type="button"
                    onClick={clearMark}
                    className="ml-2 rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100"
                  >
                    Убрать
                  </button>
                ) : null}
                <span className="mt-1 block text-xs text-neutral-500">{markName || 'не выбрана'}</span>
              </div>
              <label className="block text-sm">
                Размер знака: <span className="font-semibold">{settings.imageScale}% ширины</span>
                <input
                  type="range"
                  min={5}
                  max={50}
                  step={1}
                  value={settings.imageScale}
                  onChange={(event) => updateSettings({ imageScale: Number(event.target.value) })}
                  className="mt-1 block w-full accent-neutral-800"
                />
              </label>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              Прозрачность: <span className="font-semibold">{settings.opacity}%</span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={settings.opacity}
                onChange={(event) => updateSettings({ opacity: Number(event.target.value) })}
                className="mt-1 block w-full accent-neutral-800"
              />
            </label>
            <label className="block text-sm">
              Отступ: <span className="font-semibold">{settings.margin}%</span>
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={settings.margin}
                onChange={(event) => updateSettings({ margin: Number(event.target.value) })}
                className="mt-1 block w-full accent-neutral-800"
              />
            </label>
          </div>

          <div className="text-sm">
            <span className="mb-1 block">Положение</span>
            <div className="grid w-fit grid-cols-3 gap-1">
              {WATERMARK_POSITIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  title={item.label}
                  onClick={() => updateSettings({ position: item.id })}
                  className={`h-9 w-9 rounded border text-sm ${
                    settings.position === item.id
                      ? 'border-neutral-800 bg-neutral-200'
                      : 'border-neutral-300 hover:bg-neutral-100'
                  }`}
                >
                  {GLYPHS[item.id]}
                </button>
              ))}
            </div>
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
          Загрузите фото и добавьте текстовый или графический водяной знак: девять позиций,
          прозрачность, размер и отступ.
        </p>
      )}
    </div>
  )
}
