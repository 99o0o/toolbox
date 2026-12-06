import { useRef, type PointerEvent } from 'react'
import { formatNumber } from '@/lib/format'
import { AVATAR_SIZES, outputSize, type AvatarMode } from '@/lib/image/avatar'
import useAvatarCrop from './useAvatarCrop'

const MODES: Array<{ id: AvatarMode; label: string }> = [
  { id: 'circle', label: 'Круглая' },
  { id: 'square', label: 'Квадратная' },
  { id: 'wide', label: 'Шапка' },
]

export default function AvatarCrop() {
  const {
    mode,
    squareSize,
    zoom,
    image,
    fileName,
    loading,
    exporting,
    error,
    canvasRef,
    setMode,
    setSquareSize,
    setZoom,
    nudge,
    resetView,
    handleFile,
    exportImage,
  } = useAvatarCrop()
  const dragRef = useRef<{ x: number; y: number } | null>(null)
  const output = outputSize(mode, squareSize)

  const handleDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX, y: event.clientY }
  }

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = dragRef.current
    if (!start) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const dx = (event.clientX - start.x) / bounds.width
    const dy = (event.clientY - start.y) / bounds.height
    dragRef.current = { x: event.clientX, y: event.clientY }
    nudge(dx, dy)
  }

  const handleUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragRef.current = null
  }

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
              void handleFile(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </label>
        {image ? (
          <button
            type="button"
            onClick={resetView}
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
          >
            Сбросить вид
          </button>
        ) : null}
        <span className="text-xs text-neutral-500">
          {loading
            ? 'Открываю фото…'
            : fileName
              ? `${fileName} · результат ${formatNumber(output.width, 0)}×${formatNumber(output.height, 0)} px`
              : 'PNG, JPG или WEBP. Файл не уходит в сеть.'}
        </span>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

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
        {mode !== 'wide'
          ? AVATAR_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSquareSize(size)}
                className={`rounded border px-2 py-1 text-xs ${
                  squareSize === size
                    ? 'border-neutral-800 bg-neutral-200'
                    : 'border-neutral-300 hover:bg-neutral-100'
                }`}
              >
                {size} px
              </button>
            ))
          : null}
      </div>

      {image ? (
        <>
          <div className="mx-auto max-w-md">
            <div
              className="relative touch-none select-none overflow-hidden rounded border border-neutral-300 bg-neutral-100"
              style={{ cursor: 'grab' }}
              onPointerDown={handleDown}
              onPointerMove={handleMove}
              onPointerUp={handleUp}
              onPointerCancel={handleUp}
            >
              <canvas ref={canvasRef} className="block h-auto w-full" />
              {mode === 'circle' ? (
                <div className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-white/70" />
              ) : null}
            </div>
          </div>
          <p className="text-xs text-neutral-500">
            Перетаскивайте фото мышью или пальцем. Для круга PNG сохраняется с прозрачными углами.
          </p>

          <label className="block text-sm">
            Зум: <span className="font-semibold">{formatNumber(zoom * 100, 0)}%</span>
            <input
              type="range"
              min={100}
              max={400}
              step={5}
              value={Math.round(zoom * 100)}
              onChange={(event) => setZoom(Number(event.target.value) / 100)}
              className="mt-1 block w-full accent-neutral-800"
            />
          </label>

          <button
            type="button"
            onClick={() => void exportImage()}
            disabled={exporting}
            className="rounded border border-neutral-400 bg-neutral-100 px-3 py-1.5 text-sm font-medium hover:bg-neutral-200 disabled:opacity-50"
          >
            {exporting ? 'Сохраняю…' : `Скачать PNG ${formatNumber(output.width, 0)}×${formatNumber(output.height, 0)}`}
          </button>
        </>
      ) : (
        <p className="text-sm text-neutral-500">
          Загрузите фото, выберите круг, квадрат или шапку, затем перетащите кадр и настройте зум.
        </p>
      )}
    </div>
  )
}
