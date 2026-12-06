import { formatNumber } from '@/lib/format'
import PhotoList from './PhotoList'
import usePhotoPdf from './usePhotoPdf'

const FIELD = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm'

export default function PhotoToPdf() {
  const {
    items,
    size,
    orientation,
    marginInput,
    fit,
    building,
    progress,
    error,
    result,
    setSize,
    setOrientation,
    setMarginInput,
    setFit,
    addFiles,
    move,
    remove,
    clear,
    build,
  } = usePhotoPdf()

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
              if (event.target.files) addFiles(event.target.files)
              event.target.value = ''
            }}
          />
        </label>
        {items.length ? (
          <button
            type="button"
            onClick={clear}
            disabled={building}
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:opacity-40"
          >
            Очистить список
          </button>
        ) : null}
        <span className="text-sm text-neutral-600">
          Страниц: {formatNumber(items.length, 0)}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-neutral-600">Размер страницы</span>
          <select value={size} onChange={(event) => setSize(event.target.value as 'a4' | 'auto')} className={FIELD}>
            <option value="a4">A4</option>
            <option value="auto">Авто (по фото)</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-neutral-600">Ориентация</span>
          <select
            value={orientation}
            disabled={size === 'auto'}
            onChange={(event) =>
              setOrientation(event.target.value as 'auto' | 'portrait' | 'landscape')
            }
            className={`${FIELD} disabled:opacity-40`}
          >
            <option value="auto">Авто</option>
            <option value="portrait">Книжная</option>
            <option value="landscape">Альбомная</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-neutral-600">Поля, мм</span>
          <input
            type="number"
            min={0}
            max={50}
            step={1}
            inputMode="numeric"
            value={marginInput}
            onChange={(event) => setMarginInput(event.target.value)}
            className={FIELD}
          />
        </label>
        <label className="block text-sm">
          <span className="text-neutral-600">Вписывание</span>
          <select
            value={fit}
            onChange={(event) => setFit(event.target.value as 'contain' | 'cover' | 'stretch')}
            className={FIELD}
          >
            <option value="contain">Вписать</option>
            <option value="cover">Заполнить (с обрезкой)</option>
            <option value="stretch">Растянуть</option>
          </select>
        </label>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {result ? <p className="text-sm text-green-700">{result}</p> : null}

      <PhotoList items={items} disabled={building} onMove={move} onRemove={remove} />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void build()}
          disabled={building || !items.length}
          className="rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:opacity-40"
        >
          {building ? 'Собираем PDF…' : 'Скачать PDF'}
        </button>
        {building && progress.total ? (
          <span className="text-sm text-neutral-600">
            Страница {formatNumber(progress.done, 0)} из {formatNumber(progress.total, 0)}
          </span>
        ) : null}
      </div>

      <p className="text-xs text-neutral-500">
        Фото перекодируются в JPEG, поворот из EXIF учитывается. Всё считается в браузере.
      </p>
    </div>
  )
}
