import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber } from '@/lib/format'
import { formatInZone, offsetLabel, timeZoneList, zonedTimeToUtc, zoneOffsetMinutes } from '@/lib/time/zone'

const ZONES = ['UTC', ...timeZoneList().filter((zone) => zone !== 'UTC')]

const SELECT = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm'

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function nowLocalInput(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

function localZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

function differenceLabel(minutes: number): string {
  if (minutes === 0) return 'Одинаковое время'
  const sign = minutes > 0 ? '+' : '−'
  const absolute = Math.abs(minutes)
  const hours = Math.floor(absolute / 60)
  const rest = absolute % 60
  return `${sign}${formatNumber(hours, 0)} ч${rest ? ` ${formatNumber(rest, 0)} мин` : ''}`
}

export default function Timezone() {
  const [wall, setWall] = useState(nowLocalInput())
  const [from, setFrom] = useState(localZone())
  const [to, setTo] = useState(localZone() === 'Europe/Moscow' ? 'UTC' : 'Europe/Moscow')

  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(wall)
  let instant: Date | null = null
  if (match) {
    instant = zonedTimeToUtc(
      {
        year: Number(match[1]),
        month: Number(match[2]),
        day: Number(match[3]),
        hour: Number(match[4]),
        minute: Number(match[5]),
      },
      from,
    )
  }
  const target = instant ? formatInZone(instant, to) : null
  const fromOffset = instant ? zoneOffsetMinutes(instant, from) : Number.NaN
  const difference = target ? target.offsetMinutes - fromOffset : Number.NaN

  return (
    <div className="max-w-3xl space-y-4">
      <label className="block text-sm">
        <span className="text-neutral-600">Дата и время</span>
        <input
          type="datetime-local"
          value={wall}
          onChange={(event) => setWall(event.target.value)}
          className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-neutral-600">Из зоны</span>
          <select value={from} onChange={(event) => setFrom(event.target.value)} className={SELECT}>
            {ZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-neutral-600">В зону</span>
          <select value={to} onChange={(event) => setTo(event.target.value)} className={SELECT}>
            {ZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setWall(nowLocalInput())}
          className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100"
        >
          Сейчас
        </button>
        <button
          type="button"
          onClick={() => {
            setFrom(to)
            setTo(from)
          }}
          className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100"
        >
          Поменять зоны
        </button>
      </div>

      <div className="rounded border border-neutral-300 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-neutral-500">Время в {to}</span>
          {target ? <CopyButton text={target.text} /> : null}
        </div>
        <p className="mt-1 text-2xl font-semibold break-words">{target ? target.text : '—'}</p>
        {target ? (
          <>
            <p className="text-sm text-neutral-600">
              {target.weekday}, {offsetLabel(target.offsetMinutes)}
            </p>
            <p className="mt-1 text-sm text-neutral-600">
              Смещение от исходной зоны: {differenceLabel(difference)}
            </p>
          </>
        ) : (
          <p role="alert" className="text-sm text-red-700">
            Выберите дату и время.
          </p>
        )}
      </div>

      <p className="text-xs text-neutral-500">
        Часовые пояса считает браузер через `Intl`, включая переход на летнее время. Если время
        попадает на «пропущенный» час, результат сдвигается на час вперёд.
      </p>
    </div>
  )
}
