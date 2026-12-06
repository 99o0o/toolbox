import { formatNumber } from '@/lib/format'
import { COLLAGE_GRIDS, type FitMode } from '@/lib/image/collage'
import type { ImageFormat } from '@/lib/image/load'
import useCollage from './useCollage'

export default function PhotoCollage() {
  const {
    gridId,
    gap,
    background,
    mode,
    photos,
    loading,
    exporting,
    error,
    format,
    quality,
    capacity,
    canvasRef,
    setGridId,
    setGap,
    setBackground,
    setMode,
    setFormat,
    setQuality,
    handleFiles,
    removePhoto,
    movePhoto,
    clearPhotos,
    exportImage,
  } = useCollage()

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="cursor-pointer rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100">
          Добавить фото
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(event) => {
              void handleFiles(event.target.files)
              event.target.value = ''
            }}
          />
        </label>
        {photos.length ? (
          <button
            type="button"
            onClick={clearPhotos}
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
          >
            Очистить
          </button>
        ) : null}
        <span className="text-xs text-neutral-500">
          {loading
            ? 'Открываю фото…'
            : `Фото: ${formatNumber(photos.length, 0)} из ${formatNumber(capacity, 0)} ячеек. Файлы не уходят в сеть.`}
        </span>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      <div className="flex flex-wrap gap-2">
        {COLLAGE_GRIDS.map((grid) => (
          <button
            key={grid.id}
            type="button"
            onClick={() => setGridId(grid.id)}
            className={`rounded border px-2 py-1 text-xs ${
              gridId === grid.id
                ? 'border-neutral-800 bg-neutral-200'
                : 'border-neutral-300 hover:bg-neutral-100'
            }`}
          >
            {grid.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Промежуток:{' '}
          <span className="font-semibold">{formatNumber(gap, 0)} px</span>
          <input
            type="range"
            min={0}
            max={60}
            step={1}
            value={gap}
            onChange={(event) => setGap(Number(event.target.value))}
            className="mt-1 block w-full accent-neutral-800"
          />
        </label>
        <label className="block text-sm">
          Фон
          <input
            type="color"
            value={background}
            onChange={(event) => setBackground(event.target.value)}
            className="mt-1 block h-8 w-full rounded border border-neutral-300"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['fill', 'Заполнить ячейку'],
            ['fit', 'Вписать целиком'],
          ] as Array<[FitMode, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`rounded border px-2 py-1 text-xs ${
              mode === id
                ? 'border-neutral-800 bg-neutral-200'
                : 'border-neutral-300 hover:bg-neutral-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="relative w-full overflow-hidden rounded border border-neutral-300 bg-neutral-100">
        <canvas ref={canvasRef} className="block h-auto w-full" />
        {photos.length === 0 ? (
          <p className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-neutral-500">
            Добавьте фото — они появятся в ячейках по порядку.
          </p>
        ) : null}
      </div>

      {photos.length ? (
        <ul className="space-y-2">
          {photos.map((photo, index) => (
            <li
              key={photo.id}
              className="flex items-center gap-2 rounded border border-neutral-300 p-2"
            >
              <img
                src={photo.thumb}
                alt=""
                className="h-12 w-12 rounded object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{photo.name}</p>
                <p className="text-xs text-neutral-500">
                  Ячейка {formatNumber(index + 1, 0)}
                  {index >= capacity ? ' · не попадёт в коллаж' : ''}
                </p>
              </div>
              <button
                type="button"
                aria-label="Выше"
                onClick={() => movePhoto(photo.id, -1)}
                disabled={index === 0}
                className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:opacity-40"
              >
                ↑
              </button>
              <button
                type="button"
                aria-label="Ниже"
                onClick={() => movePhoto(photo.id, 1)}
                disabled={index === photos.length - 1}
                className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:opacity-40"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => removePhoto(photo.id)}
                className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100"
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <section className="space-y-3 rounded border border-neutral-300 p-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="block text-sm">
            Формат
            <select
              value={format}
              onChange={(event) => setFormat(event.target.value as ImageFormat)}
              className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm"
            >
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPEG</option>
            </select>
          </label>
          {format === 'image/jpeg' ? (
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
          disabled={!photos.length || exporting}
          className="rounded border border-neutral-400 bg-neutral-100 px-3 py-1.5 text-sm font-medium hover:bg-neutral-200 disabled:opacity-50"
        >
          {exporting ? 'Сохраняю…' : 'Скачать коллаж'}
        </button>
      </section>
    </div>
  )
}
