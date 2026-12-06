import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { bedtimes, formatTime, parseTime, wakeTimes } from './calc'

type Mode = 'bed' | 'wake'

const MODES: { id: Mode; label: string }[] = [
  { id: 'bed', label: 'Лечь, чтобы встать в …' },
  { id: 'wake', label: 'Встать, если лёг в …' },
]

const BED_CYCLES = [6, 5, 4, 3]
const WAKE_CYCLES = [3, 4, 5, 6]

function cycleWord(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'цикл'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'цикла'
  return 'циклов'
}

export default function Sleep() {
  const [mode, setMode] = useState<Mode>('bed')
  const [time, setTime] = useState('')

  const base = parseTime(time)
  const valid = Number.isFinite(base)

  const cycles = mode === 'bed' ? BED_CYCLES : WAKE_CYCLES
  const values = mode === 'bed' ? bedtimes(base, BED_CYCLES) : wakeTimes(base, WAKE_CYCLES)
  const rows = values.map((value, index) => ({
    cycles: cycles[index],
    time: formatTime(value),
  }))

  const label = mode === 'bed' ? 'Время подъёма' : 'Время отбоя'
  const heading = mode === 'bed' ? 'Ложитесь в' : 'Вставайте в'
  const summary = rows.map((row) => `${row.cycles} ${cycleWord(row.cycles)} — ${row.time}`).join('\n')

  return (
    <div className="max-w-xl space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Режим">
        {MODES.map((item) => {
          const active = mode === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              aria-pressed={active}
              className={
                active
                  ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white'
                  : 'rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100'
              }
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <label className="block max-w-xs text-sm">
        {label}
        <input
          type="time"
          value={time}
          onChange={(event) => setTime(event.target.value)}
          className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
        />
      </label>

      <div aria-live="polite" className="rounded border border-neutral-300 p-3">
        <div className="text-sm text-neutral-600">{heading}</div>
        <ul className="mt-1 space-y-1">
          {rows.map((row) => (
            <li key={row.cycles} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-neutral-600">
                {row.cycles} {cycleWord(row.cycles)}
              </span>
              <span className="text-lg font-semibold">{row.time}</span>
            </li>
          ))}
        </ul>
        {valid ? (
          <div className="mt-3">
            <CopyButton text={summary} />
          </div>
        ) : null}
      </div>
    </div>
  )
}
