import { NOISE_TYPES } from '@/lib/audio/noise'
import { formatPercent } from '@/lib/format'
import useNoise from './useNoise'

const PRIMARY =
  'rounded bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50'
const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'

export default function NoiseGenerator() {
  const { type, setType, volume, setVolume, playing, toggle, reset } = useNoise()
  const hint = NOISE_TYPES.find((item) => item.id === type)?.hint ?? ''

  return (
    <div className="max-w-xl space-y-4">
      <div className="grid gap-2 sm:grid-cols-3">
        {NOISE_TYPES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={type === item.id}
            onClick={() => setType(item.id)}
            className={`rounded border px-3 py-2 text-sm ${
              type === item.id
                ? 'border-neutral-900 bg-neutral-900 text-white'
                : 'border-neutral-300 hover:bg-neutral-100'
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>

      <p className="text-sm text-neutral-600">{hint}</p>

      <label className="block text-sm">
        Громкость: {formatPercent(volume, 0)}
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          className="mt-1 w-full"
        />
      </label>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={PRIMARY} onClick={toggle}>
          {playing ? 'Стоп' : 'Включить шум'}
        </button>
        <button type="button" className={BUTTON} onClick={reset}>
          Сбросить
        </button>
      </div>

      <p className="text-xs text-neutral-500">
        {playing ? 'Шум играет по кругу.' : 'Шум остановлен.'} Звук генерируется в браузере
        через Web Audio, файлы не скачиваются.
      </p>
    </div>
  )
}
