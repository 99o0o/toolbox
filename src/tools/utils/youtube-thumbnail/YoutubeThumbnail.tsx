import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { parseYoutubeId, thumbnailUrls, watchUrl } from '@/lib/utils/youtube'

export default function YoutubeThumbnail() {
  const [input, setInput] = useState('')
  const id = parseYoutubeId(input)
  const invalid = input.trim() !== '' && !id
  const thumbnails = id ? thumbnailUrls(id) : []

  return (
    <div className="max-w-3xl space-y-4">
      <label className="block text-sm">
        <span className="text-neutral-600">Ссылка на видео YouTube</span>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
        />
      </label>

      {invalid ? (
        <p role="alert" className="text-sm text-red-700">
          Не удалось найти id видео. Подойдут ссылки watch, youtu.be, shorts, embed и live.
        </p>
      ) : null}

      {id ? (
        <>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-neutral-600">id: {id}</span>
            <CopyButton text={watchUrl(id)} label="Скопировать ссылку" />
            <a
              href={watchUrl(id)}
              target="_blank"
              rel="noreferrer"
              className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100"
            >
              Открыть видео
            </a>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {thumbnails.map((thumb) => (
              <div key={thumb.name} className="space-y-1 rounded border border-neutral-300 p-2">
                <img
                  src={thumb.url}
                  alt={`Обложка ${thumb.label}`}
                  loading="lazy"
                  className="aspect-video w-full rounded bg-neutral-100 object-cover"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-neutral-600">{thumb.label}</span>
                  <span className="flex items-center gap-2">
                    <CopyButton text={thumb.url} />
                    <a
                      href={thumb.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100"
                    >
                      Открыть
                    </a>
                  </span>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-neutral-500">
            Максимальное качество есть не у всех видео. Если картинка не открылась, берите SD или HQ.
          </p>
        </>
      ) : (
        <p className="text-sm text-neutral-500">Вставьте ссылку — покажем четыре размера обложки.</p>
      )}
    </div>
  )
}
