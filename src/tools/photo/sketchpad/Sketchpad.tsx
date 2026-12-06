import { formatNumber } from '@/lib/format'
import useSketchpad, { SKETCH_HEIGHT, SKETCH_WIDTH } from './useSketchpad'

export default function Sketchpad() {
  const {
    tool,
    color,
    width,
    exporting,
    error,
    canUndo,
    canRedo,
    canvasRef,
    setTool,
    setColor,
    setWidth,
    handleDown,
    handleMove,
    handleUp,
    undoStroke,
    redoStroke,
    clear,
    exportPng,
  } = useSketchpad()

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['brush', 'Кисть'],
            ['eraser', 'Ластик'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTool(id)}
            className={`rounded border px-3 py-1.5 text-sm ${
              tool === id
                ? 'border-neutral-800 bg-neutral-200'
                : 'border-neutral-300 hover:bg-neutral-100'
            }`}
          >
            {label}
          </button>
        ))}
        <label className="flex items-center gap-2 text-sm">
          Цвет
          <input
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            className="h-8 w-10 rounded border border-neutral-300"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          Толщина: <span className="font-semibold">{formatNumber(width, 0)}</span>
          <input
            type="range"
            min={1}
            max={40}
            step={1}
            value={width}
            onChange={(event) => setWidth(Number(event.target.value))}
            className="w-28 accent-neutral-800"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={undoStroke}
          disabled={!canUndo}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:opacity-40"
        >
          Отменить
        </button>
        <button
          type="button"
          onClick={redoStroke}
          disabled={!canRedo}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:opacity-40"
        >
          Повторить
        </button>
        <button
          type="button"
          onClick={clear}
          disabled={!canUndo}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:opacity-40"
        >
          Очистить
        </button>
        <button
          type="button"
          onClick={() => void exportPng()}
          disabled={exporting}
          className="rounded border border-neutral-400 bg-neutral-100 px-3 py-1.5 text-sm font-medium hover:bg-neutral-200 disabled:opacity-50"
        >
          {exporting ? 'Сохраняю…' : 'Скачать PNG'}
        </button>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      <div className="overflow-hidden rounded border border-neutral-300 bg-white">
        <canvas
          ref={canvasRef}
          width={SKETCH_WIDTH}
          height={SKETCH_HEIGHT}
          className="block h-auto w-full touch-none select-none"
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
        />
      </div>
      <p className="text-xs text-neutral-500">
        Рисуйте мышью или пальцем. Ластик стирает в белый, поэтому PNG сохраняется с белым фоном.
      </p>
    </div>
  )
}
