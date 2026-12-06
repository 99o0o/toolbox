import { useState } from 'react'
import { formatClock, formatFileSize } from '@/lib/format'
import useRecorder from './useRecorder'

const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'
const PRIMARY =
  'rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50'

function defaultName(): string {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `запись-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}`
}

const STATUS_TEXT = {
  idle: 'Готов к записи',
  recording: 'Идёт запись…',
  paused: 'Пауза',
  processing: 'Перекодирую в WAV…',
  ready: 'Запись готова',
}

export default function VoiceRecorder() {
  const { status, elapsedMs, error, notice, url, size, start, pause, resume, stop, reset, download } =
    useRecorder()
  const [name, setName] = useState(defaultName)

  const active = status === 'recording' || status === 'paused'

  return (
    <div className="max-w-2xl space-y-4">
      <div className="rounded border border-neutral-200 p-4 text-center">
        <div
          className="text-4xl font-semibold tabular-nums"
          aria-live="polite"
          aria-label={`Время записи ${formatClock(elapsedMs / 1000)}`}
        >
          {formatClock(elapsedMs / 1000)}
        </div>
        <div className="mt-1 flex items-center justify-center gap-2 text-sm text-neutral-600">
          {status === 'recording' ? (
            <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" />
          ) : null}
          {STATUS_TEXT[status]}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {status === 'idle' || status === 'ready' ? (
          <button type="button" className={PRIMARY} onClick={() => void start()}>
            {status === 'ready' ? 'Записать заново' : 'Начать запись'}
          </button>
        ) : null}
        {status === 'recording' ? (
          <button type="button" className={BUTTON} onClick={pause}>
            Пауза
          </button>
        ) : null}
        {status === 'paused' ? (
          <button type="button" className={BUTTON} onClick={resume}>
            Продолжить
          </button>
        ) : null}
        {active ? (
          <button type="button" className={BUTTON} onClick={stop}>
            Стоп
          </button>
        ) : null}
        {status === 'ready' ? (
          <button type="button" className={BUTTON} onClick={reset}>
            Удалить запись
          </button>
        ) : null}
      </div>

      <p className="text-xs text-neutral-500">
        Микрофон запрашивается только по кнопке. Запись идёт через MediaRecorder, затем
        перекодируется в WAV 16 бит. До 10 минут. Всё происходит в браузере.
      </p>

      {error ? (
        <p className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">{error}</p>
      ) : null}
      {notice ? (
        <p className="rounded border border-neutral-200 bg-neutral-50 p-2 text-sm">{notice}</p>
      ) : null}

      {url ? (
        <section className="space-y-2 rounded border border-neutral-200 p-3">
          <h2 className="text-sm font-semibold">Прослушивание</h2>
          <audio controls src={url} className="w-full">
            Ваш браузер не поддерживает аудиоплеер.
          </audio>
          <label className="block text-sm">
            Имя файла
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1 w-full rounded border border-neutral-300 px-2 py-1 text-sm"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={PRIMARY} onClick={() => download(name)}>
              Скачать WAV
            </button>
            <span className="text-sm text-neutral-600">WAV 16 бит · {formatFileSize(size)}</span>
          </div>
        </section>
      ) : null}
    </div>
  )
}
