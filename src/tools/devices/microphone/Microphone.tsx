import { dbToPercent, formatDb, toDb } from '@/lib/audio/tone'
import { formatNumber } from '@/lib/format'
import useMicrophone from './useMicrophone'

const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'
const PRIMARY =
  'rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50'

export default function Microphone() {
  const { running, starting, error, levelRms, levelPeak, start, stop } = useMicrophone()

  const db = toDb(levelRms)
  const levelPercent = dbToPercent(db)
  const peakPercent = dbToPercent(toDb(levelPeak))

  return (
    <div className="max-w-xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {running ? (
          <button type="button" className={BUTTON} onClick={stop}>
            Остановить
          </button>
        ) : (
          <button
            type="button"
            className={PRIMARY}
            disabled={starting}
            onClick={() => void start()}
          >
            {starting ? 'Запрашиваю доступ…' : 'Включить микрофон'}
          </button>
        )}
        <span className="text-sm text-neutral-600">{running ? 'Микрофон работает' : 'Выключен'}</span>
      </div>

      <section className="space-y-3 rounded border border-neutral-200 p-4" aria-live="polite">
        <div>
          <div className="flex items-center justify-between text-sm">
            <span>Уровень (RMS)</span>
            <span className="tabular-nums">{formatDb(levelRms)}</span>
          </div>
          <div className="mt-1 h-3 w-full overflow-hidden rounded bg-neutral-200">
            <div
              className="h-full bg-neutral-900 transition-[width] duration-75"
              style={{ width: `${levelPercent.toFixed(1)}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-sm">
            <span>Пик</span>
            <span className="tabular-nums">{formatNumber(levelPeak, 3)}</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded bg-neutral-200">
            <div
              className="h-full bg-neutral-500 transition-[width] duration-75"
              style={{ width: `${peakPercent.toFixed(1)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <div className="text-neutral-600">RMS</div>
            <div className="font-semibold tabular-nums">{formatNumber(levelRms, 3)}</div>
          </div>
          <div>
            <div className="text-neutral-600">Пик</div>
            <div className="font-semibold tabular-nums">{formatNumber(levelPeak, 3)}</div>
          </div>
        </div>
      </section>

      {error ? (
        <p role="alert" className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <p className="text-xs text-neutral-500">
        Говорите обычным голосом: шкала покажет громкость. Микрофон запрашивается только
        по кнопке и выключается при уходе с экрана. Нужен HTTPS или localhost.
      </p>
    </div>
  )
}
