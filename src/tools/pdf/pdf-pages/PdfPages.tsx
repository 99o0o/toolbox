import { formatFileSize, formatNumber } from '@/lib/format'
import PageList from './PageList'
import usePdfPages, { THUMB_LIMIT } from './usePdfPages'

export default function PdfPages() {
  const {
    file,
    pages,
    selected,
    sizes,
    thumbs,
    loading,
    extracting,
    error,
    result,
    load,
    reset,
    toggle,
    selectEverything,
    selectNothing,
    invert,
    move,
    remove,
    extract,
  } = usePdfPages()

  const busy = loading || extracting

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="cursor-pointer rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100">
          Загрузить PDF
          <input
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(event) => {
              const next = event.target.files?.[0]
              event.target.value = ''
              if (next) void load(next)
            }}
          />
        </label>
        {file ? (
          <button
            type="button"
            onClick={reset}
            disabled={busy}
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:opacity-40"
          >
            Сбросить
          </button>
        ) : null}
        {file ? (
          <span className="min-w-0 text-sm break-all text-neutral-600">
            {file.name} · {formatFileSize(file.size)}
          </span>
        ) : null}
      </div>

      {loading ? <p className="text-sm text-neutral-600">Читаем PDF…</p> : null}

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {result ? <p className="text-sm text-green-700">{result}</p> : null}

      {pages.length ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={selectEverything}
              disabled={busy}
              className="rounded border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100 disabled:opacity-40"
            >
              Все
            </button>
            <button
              type="button"
              onClick={selectNothing}
              disabled={busy}
              className="rounded border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100 disabled:opacity-40"
            >
              Снять
            </button>
            <button
              type="button"
              onClick={invert}
              disabled={busy}
              className="rounded border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100 disabled:opacity-40"
            >
              Инвертировать
            </button>
            <span className="text-sm text-neutral-600">
              Выбрано: {formatNumber(selected.size, 0)} из {formatNumber(pages.length, 0)}
            </span>
            <button
              type="button"
              onClick={() => void extract()}
              disabled={busy || selected.size === 0}
              className="rounded bg-neutral-900 px-3 py-1 text-sm text-white hover:bg-neutral-700 disabled:opacity-40"
            >
              {extracting ? 'Собираем PDF…' : `Скачать PDF (${formatNumber(selected.size, 0)})`}
            </button>
          </div>

          {pages.length > THUMB_LIMIT ? (
            <p className="text-xs text-neutral-500">
              Миниатюры показаны для первых {formatNumber(THUMB_LIMIT, 0)} страниц.
            </p>
          ) : null}

          <PageList
            pages={pages}
            selected={selected}
            sizes={sizes}
            thumbs={thumbs}
            disabled={busy}
            onToggle={toggle}
            onMove={move}
            onRemove={remove}
          />
        </>
      ) : !loading && !error ? (
        <p className="text-sm text-neutral-500">
          Выберите PDF, чтобы увидеть страницы и собрать новый файл.
        </p>
      ) : null}

      <p className="text-xs text-neutral-500">
        Файл не загружается на сервер — страницы извлекаются в браузере.
      </p>
    </div>
  )
}
