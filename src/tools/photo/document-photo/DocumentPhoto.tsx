import { formatNumber } from '@/lib/format'
import { A4, DOC_DPI, DOC_SIZES } from '@/lib/image/docPhoto'
import useDocPhoto from './useDocPhoto'

export default function DocumentPhoto() {
  const {
    sizeId,
    size,
    copies,
    marginMm,
    gapMm,
    pixels,
    plan,
    source,
    fileName,
    loading,
    exporting,
    error,
    photoCanvasRef,
    sheetCanvasRef,
    setSizeId,
    setCopies,
    setMarginMm,
    setGapMm,
    handleFile,
    exportJpg,
    exportPdf,
  } = useDocPhoto()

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
        <span className="text-xs text-neutral-500">
          {loading
            ? 'Открываю фото…'
            : fileName
              ? `${fileName} · ${formatNumber(pixels.width, 0)}×${formatNumber(pixels.height, 0)} px при ${formatNumber(DOC_DPI, 0)} DPI`
              : 'PNG, JPG или WEBP. Файл не уходит в сеть.'}
        </span>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      <div className="flex flex-wrap gap-2">
        {DOC_SIZES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSizeId(item.id)}
            className={`rounded border px-2 py-1 text-xs ${
              sizeId === item.id
                ? 'border-neutral-800 bg-neutral-200'
                : 'border-neutral-300 hover:bg-neutral-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-sm">
          Копий на листе
          <input
            type="number"
            min={1}
            max={60}
            value={copies}
            onChange={(event) => setCopies(Math.max(1, Number(event.target.value) || 1))}
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm"
          />
        </label>
        <label className="block text-sm">
          Поля: <span className="font-semibold">{formatNumber(marginMm, 0)} мм</span>
          <input
            type="range"
            min={0}
            max={30}
            step={1}
            value={marginMm}
            onChange={(event) => setMarginMm(Number(event.target.value))}
            className="mt-1 block w-full accent-neutral-800"
          />
        </label>
        <label className="block text-sm">
          Промежуток: <span className="font-semibold">{formatNumber(gapMm, 0)} мм</span>
          <input
            type="range"
            min={0}
            max={20}
            step={1}
            value={gapMm}
            onChange={(event) => setGapMm(Number(event.target.value))}
            className="mt-1 block w-full accent-neutral-800"
          />
        </label>
      </div>

      <p className="text-sm text-neutral-600">
        Фото {formatNumber(size.widthMm, 1)}×{formatNumber(size.heightMm, 1)} мм,{' '}
        {formatNumber(pixels.width, 0)}×{formatNumber(pixels.height, 0)} px. Лист A4{' '}
        {formatNumber(A4.widthMm, 0)}×{formatNumber(A4.heightMm, 0)} мм: до{' '}
        {formatNumber(plan.perPage, 0)} копий на страницу, страниц —{' '}
        {formatNumber(plan.pages, 0)}.
      </p>

      {source ? (
        <>
          <div className="flex flex-wrap items-start gap-4">
            <div className="w-40">
              <p className="mb-1 text-xs text-neutral-500">Одно фото</p>
              <canvas
                ref={photoCanvasRef}
                className="block h-auto w-full rounded border border-neutral-300"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-xs text-neutral-500">Первая страница A4</p>
              <canvas
                ref={sheetCanvasRef}
                className="block h-auto w-full max-w-sm rounded border border-neutral-300"
              />
            </div>
          </div>

          {plan.perPage === 0 ? (
            <p className="text-sm text-red-700">
              Фото больше листа A4 — уменьшите размер или поля.
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void exportJpg()}
              className="rounded border border-neutral-400 bg-neutral-100 px-3 py-1.5 text-sm font-medium hover:bg-neutral-200"
            >
              Скачать JPG
            </button>
            <button
              type="button"
              onClick={() => void exportPdf()}
              disabled={exporting || plan.perPage === 0}
              className="rounded border border-neutral-400 bg-neutral-100 px-3 py-1.5 text-sm font-medium hover:bg-neutral-200 disabled:opacity-50"
            >
              {exporting ? 'Собираю PDF…' : 'Скачать PDF на A4'}
            </button>
          </div>
        </>
      ) : (
        <p className="text-sm text-neutral-500">
          Загрузите портрет: он обрежется по центру под выбранный размер документа, а JPG и PDF
          будут в 300 DPI.
        </p>
      )}
    </div>
  )
}
