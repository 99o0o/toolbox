import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { parseNumber } from '@/lib/format'
import {
  coinFlip,
  makeTeams,
  parseNames,
  randomInts,
  type NumbersResult,
  type TeamsResult,
} from './calc'

type Mode = 'coin' | 'numbers' | 'teams'

const MODES: { id: Mode; label: string }[] = [
  { id: 'coin', label: 'Монетка' },
  { id: 'numbers', label: 'Числа' },
  { id: 'teams', label: 'Команды' },
]

const INPUT_CLASS = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1'
const BUTTON_CLASS =
  'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white hover:bg-neutral-800'

export default function Randomizer() {
  const [mode, setMode] = useState<Mode>('coin')

  const [coin, setCoin] = useState('')
  const [min, setMin] = useState('1')
  const [max, setMax] = useState('100')
  const [count, setCount] = useState('5')
  const [unique, setUnique] = useState(false)
  const [numbers, setNumbers] = useState<NumbersResult | null>(null)
  const [names, setNames] = useState('')
  const [teamCount, setTeamCount] = useState('2')
  const [teams, setTeams] = useState<TeamsResult | null>(null)

  const numbersText = numbers && numbers.error === null ? numbers.values.join(', ') : ''
  const teamsText =
    teams && teams.error === null
      ? teams.teams.map((team, index) => `Команда ${index + 1}: ${team.join(', ')}`).join('\n')
      : ''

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

      {mode === 'coin' ? (
        <div className="space-y-3">
          <button type="button" onClick={() => setCoin(coinFlip())} className={BUTTON_CLASS}>
            Подбросить
          </button>
          <div aria-live="polite" className="rounded border border-neutral-300 p-3">
            <div className="text-sm text-neutral-600">Результат</div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-lg font-semibold">{coin || '—'}</span>
              {coin ? <CopyButton text={coin} /> : null}
            </div>
          </div>
        </div>
      ) : null}

      {mode === 'numbers' ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              Минимум
              <input
                inputMode="numeric"
                value={min}
                onChange={(event) => {
                  setMin(event.target.value)
                  setNumbers(null)
                }}
                className={INPUT_CLASS}
              />
            </label>
            <label className="block text-sm">
              Максимум
              <input
                inputMode="numeric"
                value={max}
                onChange={(event) => {
                  setMax(event.target.value)
                  setNumbers(null)
                }}
                className={INPUT_CLASS}
              />
            </label>
            <label className="block text-sm">
              Количество
              <input
                inputMode="numeric"
                value={count}
                onChange={(event) => {
                  setCount(event.target.value)
                  setNumbers(null)
                }}
                className={INPUT_CLASS}
              />
            </label>
            <label className="flex items-center gap-2 self-end text-sm">
              <input
                type="checkbox"
                checked={unique}
                onChange={(event) => {
                  setUnique(event.target.checked)
                  setNumbers(null)
                }}
              />
              Без повторов
            </label>
          </div>
          <button
            type="button"
            onClick={() =>
              setNumbers(randomInts(parseNumber(min), parseNumber(max), parseNumber(count), unique))
            }
            className={BUTTON_CLASS}
          >
            Сгенерировать
          </button>
          <div aria-live="polite" className="rounded border border-neutral-300 p-3">
            <div className="text-sm text-neutral-600">Результат</div>
            {numbers === null ? (
              <p className="mt-1 text-sm text-neutral-500">Нажмите «Сгенерировать».</p>
            ) : numbers.error !== null ? (
              <p className="mt-1 text-sm text-red-700">{numbers.error}</p>
            ) : (
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="text-lg font-semibold break-all">{numbersText}</span>
                <CopyButton text={numbersText} />
              </div>
            )}
          </div>
        </div>
      ) : null}

      {mode === 'teams' ? (
        <div className="space-y-3">
          <label className="block text-sm">
            Имена через запятую или с новой строки
            <textarea
              value={names}
              onChange={(event) => {
                setNames(event.target.value)
                setTeams(null)
              }}
              rows={4}
              placeholder="Аня, Боря, Вера"
              className={INPUT_CLASS}
            />
          </label>
          <label className="block max-w-xs text-sm">
            Число команд
            <input
              inputMode="numeric"
              value={teamCount}
              onChange={(event) => {
                setTeamCount(event.target.value)
                setTeams(null)
              }}
              className={INPUT_CLASS}
            />
          </label>
          <button
            type="button"
            onClick={() => setTeams(makeTeams(parseNames(names), parseNumber(teamCount)))}
            className={BUTTON_CLASS}
          >
            Разделить
          </button>
          <div aria-live="polite" className="rounded border border-neutral-300 p-3">
            <div className="text-sm text-neutral-600">Команды</div>
            {teams === null ? (
              <p className="mt-1 text-sm text-neutral-500">Нажмите «Разделить».</p>
            ) : teams.error !== null ? (
              <p className="mt-1 text-sm text-red-700">{teams.error}</p>
            ) : (
              <div className="mt-1 space-y-2">
                <ul className="space-y-2">
                  {teams.teams.map((team, index) => (
                    <li key={index} className="text-sm">
                      <span className="font-medium">Команда {index + 1}:</span>{' '}
                      <span className="break-words">{team.join(', ')}</span>
                    </li>
                  ))}
                </ul>
                <CopyButton text={teamsText} />
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
