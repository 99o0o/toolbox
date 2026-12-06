import type { ExifData } from '@/lib/image/exif'

type ExifPanelProps = {
  exif: ExifData | null
  canStripExif: boolean
  onStripExif: () => void
}

export default function ExifPanel({ exif, canStripExif, onStripExif }: ExifPanelProps) {
  return (
    <section className="space-y-2 rounded border border-neutral-300 p-3">
      <h2 className="text-sm font-semibold">EXIF</h2>
      {exif && exif.entries.length > 0 ? (
        <div className="divide-y divide-neutral-200 rounded border border-neutral-200">
          {exif.entries.map((entry) => (
            <div key={entry.tag} className="flex gap-2 px-2 py-1 text-xs">
              <span className="w-32 shrink-0 text-neutral-500">{entry.label}</span>
              <span className="min-w-0 flex-1 break-all">{entry.value}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-neutral-500">
          Метаданные не найдены. Для PNG и WEBP EXIF обычно отсутствует.
        </p>
      )}

      <p className="text-xs text-neutral-500">
        Ориентация камеры применена при загрузке. Экспорт через canvas метаданные не сохраняет.
      </p>

      {exif && exif.orientation !== 1 ? (
        <p className="text-xs text-neutral-500">
          Снимок повёрнут камерой: удаление APP1 без перекодирования положит его на бок.
          Используйте «Скачать» — ориентация применится, метаданные уйдут.
        </p>
      ) : null}

      {canStripExif ? (
        <button
          type="button"
          onClick={onStripExif}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
        >
          Удалить EXIF из JPEG
        </button>
      ) : null}
    </section>
  )
}
