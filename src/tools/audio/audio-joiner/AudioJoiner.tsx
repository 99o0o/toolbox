import { useState } from 'react'
import { formatClock, formatFileSize, formatNumber } from '@/lib/format'
import useAudioJoiner from './useAudioJoiner'

const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'
const PRIMARY =
  'rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50'
const SMALL =
  'rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'

function channelLabel(count: number): string {
  if (count === 1) return 'моно'
  if (count === 2) return 'стерео'
  return `${count} канала`
}

export default function AudioJoiner() {
  const {
    items,
    loading,
    error,
    notice,
    duration,
    converted,
    targetRate,
    targetChannels,
    exportSize,
    addFiles,
    move,
    remove,
    clear,
    exportWav,
    itemDuration,
  } = useAudioJoiner()
  const [name, setName] = useState('склейка')

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className={`${BUTTON} cursor-pointer`}>
          Добавить файлы
          <input
            type="file"
            accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
            multiple
            className="sr-only"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? [])
              event.target.value = ''
              void addFiles(files)
            }}
          />
        </label>
        {items.length > 0 ? (
          <button type="button" className={BUTTON} onClick={clear}>
            Очистить список
          </button>
        ) : null}
      </div>

      <p className="text-xs text-neutral-500">
        MP3, WAV, OGG. Суммарно до 10 минут. Файлы декодируются и склеиваются в браузере,
        никуда не отправляются.
      </p>

      {loading ? <p className="text-sm text-neutral-600">Декодирую файлы…</p> : null}
      {error ? (
        <p className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">{error}</p>
      ) : null}
      {notice ? (
        <p className="rounded border border-neutral-200 bg-neutral-50 p-2 text-sm">{notice}</p>
      ) : null}

      {items.length === 0 ? (
        <p className="text-sm text-neutral-500">
          Добавьте два или больше аудиофайла — они встанут в список в порядке выбора.
        </p>
      ) : (
        <>
          <div className="rounded border border-neutral-200 p-3 text-sm">
            <div className="font-medium">
              {items.length} {items.length === 1 ? 'файл' : 'файла'} · {formatClock(duration)}
            </div>
            <div className="mt-1 text-neutral-600">
              Итог: WAV 16 бит, {formatNumber(targetRate, 0)} Гц, {channelLabel(targetChannels)} ·{' '}
              {formatFileSize(exportSize)}
            </div>
          </div>

          {converted ? (
            <p className="rounded border border-amber-200 bg-amber-50 p-2 text-sm text-amber-800">
              Файлы отличаются по частоте или каналам. Всё приводится к первому файлу:{' '}
              {formatNumber(targetRate, 0)} Гц, {channelLabel(targetChannels)}. Частота —
              линейная интерполяция, стерео в моно — среднее каналов, моно в стерео — копия.
            </p>
          ) : null}

          <ol className="space-y-2">
            {items.map((item, index) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-2 rounded border border-neutral-200 p-2 text-sm"
              >
                <span className="w-6 text-neutral-500">{index + 1}.</span>
                <span className="min-w-0 flex-1 break-all">{item.name}</span>
                <span className="text-neutral-600 tabular-nums">
                  {formatClock(itemDuration(item))} · {formatNumber(item.sampleRate, 0)} Гц ·{' '}
                  {channelLabel(item.channels.length)}
                </span>
                <span className="flex gap-1">
                  <button
                    type="button"
                    className={SMALL}
                    aria-label={`Поднять ${item.name}`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className={SMALL}
                    aria-label={`Опустить ${item.name}`}
                    disabled={index === items.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className={SMALL}
                    aria-label={`Удалить ${item.name}`}
                    onClick={() => remove(item.id)}
                  >
                    ✕
                  </button>
                </span>
              </li>
            ))}
          </ol>

          <section className="space-y-2 rounded border border-neutral-200 p-3">
            <h2 className="text-sm font-semibold">Экспорт</h2>
            <label className="block text-sm">
              Имя файла
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1 w-full rounded border border-neutral-300 px-2 py-1 text-sm"
              />
            </label>
            <button type="button" className={PRIMARY} onClick={() => exportWav(name)}>
              Склеить и скачать WAV
            </button>
          </section>
        </>
      )}
    </div>
  )
}
