import { MAX_BPM, MIN_BPM } from '@/lib/audio/metronome'
import useMetronome from './useMetronome'

const PRIMARY =
  'rounded bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50'
const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'

export default function Metronome() {
  const { bpm, setBpm, accent, setAccent, running, beat, count, toggle } = useMetronome()

  return (
    <div className="max-w-xl space-y-4">
      <div className="rounded border border-neutral-200 p-4 text-center">
        <div className="text-5xl font-semibold tabular-nums">{bpm}</div>
        <div className="mt-1 text-sm text-neutral-600">ударов в минуту</div>
        <div className="mt-4 flex items-center justify-center gap-2" aria-label="Доли такта">
          {Array.from({ length: 4 }, (_, index) => (
            <span
              key={index}
              className={`inline-block h-4 w-4 rounded-full border ${
                running && beat === index
                  ? index === 0
                    ? 'border-neutral-900 bg-neutral-900'
                    : 'border-neutral-500 bg-neutral-500'
                  : 'border-neutral-300 bg-white'
              }`}
            />
          ))}
        </div>
        <div className="mt-2 text-xs text-neutral-500">
          {running ? `Удар ${count}` : 'Остановлен'} · 4 доли, акцент на первой
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={PRIMARY} onClick={toggle}>
          {running ? 'Стоп' : 'Старт'}
        </button>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={accent}
            onChange={(event) => setAccent(event.target.checked)}
          />
          Акцент на первой доле
        </label>
      </div>

      <label className="block text-sm">
        Темп: {bpm} BPM
        <input
          type="range"
          min={MIN_BPM}
          max={MAX_BPM}
          step={1}
          value={bpm}
          onChange={(event) => setBpm(Number(event.target.value))}
          className="mt-1 w-full"
        />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          min={MIN_BPM}
          max={MAX_BPM}
          step={1}
          value={bpm}
          onChange={(event) => setBpm(Number(event.target.value))}
          className="w-24 rounded border border-neutral-300 px-2 py-1 text-sm"
          aria-label="Темп в BPM"
        />
        <button type="button" className={BUTTON} onClick={() => setBpm(60)}>
          60
        </button>
        <button type="button" className={BUTTON} onClick={() => setBpm(90)}>
          90
        </button>
        <button type="button" className={BUTTON} onClick={() => setBpm(120)}>
          120
        </button>
        <button type="button" className={BUTTON} onClick={() => setBpm(180)}>
          180
        </button>
      </div>

      <p className="text-xs text-neutral-500">
        Удары планируются вперёд по часам AudioContext, поэтому темп не уплывает.
        Диапазон 30–240 BPM.
      </p>
    </div>
  )
}
