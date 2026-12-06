import { formatFrequency } from '@/lib/audio/tone'
import useHeadphones, { HEADPHONES_MODES } from './useHeadphones'

const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'
const PRIMARY =
  'rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50'

export default function Headphones() {
  const { mode, volume, running, error, start, stop, chooseMode, changeVolume } = useHeadphones()

  return (
    <div className="max-w-xl space-y-4">
      <p className="rounded border border-neutral-200 bg-neutral-50 p-3 text-sm">
        Наденьте наушники. Левый канал должен звучать в левом ухе, правый — в правом.
        Если стороны перепутаны, проверьте, как надеты наушники или подключён разъём.
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Канал">
        {HEADPHONES_MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={mode === item.id}
            onClick={() => chooseMode(item.id)}
            className={mode === item.id ? PRIMARY : BUTTON}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label className="block text-sm">
        Громкость: {volume}%
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={volume}
          onChange={(event) => changeVolume(Number(event.target.value))}
          className="mt-1 block w-full"
        />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        {running ? (
          <button type="button" className={BUTTON} onClick={stop}>
            Остановить
          </button>
        ) : (
          <button type="button" className={PRIMARY} onClick={() => void start()}>
            Включить тон
          </button>
        )}
        <span className="text-sm text-neutral-600">
          {running ? `Звучит ${formatFrequency(440)}` : 'Тишина'}
        </span>
      </div>

      {error ? (
        <p role="alert" className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <p className="text-xs text-neutral-500">
        Тон тихий по умолчанию. Начните с малой громкости и прибавляйте постепенно.
      </p>
    </div>
  )
}
