import { formatFileSize } from '@/lib/format'
import useMp3Tags, { type TagField } from './useMp3Tags'

const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'
const PRIMARY =
  'rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50'

const FIELDS: Array<{ field: TagField; label: string; placeholder: string }> = [
  { field: 'title', label: 'Название', placeholder: 'Название трека' },
  { field: 'artist', label: 'Исполнитель', placeholder: 'Кто исполняет' },
  { field: 'album', label: 'Альбом', placeholder: 'Название альбома' },
  { field: 'year', label: 'Год', placeholder: '2024' },
  { field: 'genre', label: 'Жанр', placeholder: 'Рок, поп, джаз…' },
]

export default function Mp3Tags() {
  const {
    file,
    tags,
    cover,
    coverUrl,
    outName,
    setOutName,
    loading,
    saving,
    error,
    notice,
    size,
    savedSize,
    selectFile,
    updateTag,
    selectCover,
    removeCover,
    save,
  } = useMp3Tags()

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className={`${BUTTON} cursor-pointer`}>
          Выбрать MP3
          <input
            type="file"
            accept=".mp3,audio/mpeg,audio/mp3"
            className="sr-only"
            onChange={(event) => {
              const next = event.target.files?.[0]
              event.target.value = ''
              void selectFile(next)
            }}
          />
        </label>
        {file ? (
          <span className="text-sm text-neutral-600">
            {file.name} · {formatFileSize(size)}
          </span>
        ) : null}
      </div>

      <p className="text-xs text-neutral-500">
        Читает и записывает ID3-теги и обложку. Звук не перекодируется: меняется только
        тег. Файл обрабатывается в браузере.
      </p>

      {loading ? <p className="text-sm text-neutral-600">Читаю теги…</p> : null}
      {error ? (
        <p className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">{error}</p>
      ) : null}
      {notice ? (
        <p className="rounded border border-neutral-200 bg-neutral-50 p-2 text-sm">{notice}</p>
      ) : null}

      {!file ? (
        <p className="text-sm text-neutral-500">
          Выберите MP3 — поля заполнятся текущими тегами, если они есть.
        </p>
      ) : (
        <>
          <section className="space-y-3 rounded border border-neutral-200 p-3">
            <h2 className="text-sm font-semibold">Теги</h2>
            {FIELDS.map((item) => (
              <label key={item.field} className="block text-sm">
                <span className="text-neutral-600">{item.label}</span>
                <input
                  type="text"
                  value={tags[item.field]}
                  placeholder={item.placeholder}
                  inputMode={item.field === 'year' ? 'numeric' : undefined}
                  maxLength={item.field === 'year' ? 4 : undefined}
                  onChange={(event) => updateTag(item.field, event.target.value)}
                  className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
                />
              </label>
            ))}
          </section>

          <section className="space-y-2 rounded border border-neutral-200 p-3">
            <h2 className="text-sm font-semibold">Обложка</h2>
            <div className="flex flex-wrap items-center gap-3">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt="Обложка"
                  className="h-24 w-24 rounded border border-neutral-200 object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded border border-dashed border-neutral-300 text-center text-xs text-neutral-500">
                  Нет обложки
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <label className={`${BUTTON} cursor-pointer`}>
                  {cover ? 'Заменить' : 'Добавить'}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                      const next = event.target.files?.[0]
                      event.target.value = ''
                      void selectCover(next)
                    }}
                  />
                </label>
                {cover ? (
                  <button type="button" className={BUTTON} onClick={removeCover}>
                    Убрать
                  </button>
                ) : null}
              </div>
            </div>
            <p className="text-xs text-neutral-500">
              JPEG, PNG или WEBP до 5 МБ. Если убрать обложку, в новом файле её не будет.
            </p>
          </section>

          <section className="space-y-2 rounded border border-neutral-200 p-3">
            <h2 className="text-sm font-semibold">Сохранение</h2>
            <label className="block text-sm">
              Имя файла
              <input
                type="text"
                value={outName}
                onChange={(event) => setOutName(event.target.value)}
                className="mt-1 w-full rounded border border-neutral-300 px-2 py-1 text-sm"
              />
            </label>
            <button type="button" className={PRIMARY} onClick={() => void save()} disabled={saving}>
              {saving ? 'Записываю…' : 'Записать теги и скачать MP3'}
            </button>
            {savedSize > 0 ? (
              <p className="text-sm text-neutral-600">
                Готовый файл: {formatFileSize(savedSize)}
              </p>
            ) : null}
          </section>
        </>
      )}
    </div>
  )
}
