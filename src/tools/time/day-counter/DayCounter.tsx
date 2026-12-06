import { useState } from 'react'
import NumberField from '@/components/NumberField'
import { formatNumber, parseNumber } from '@/lib/format'
import { addDays, dayDifference, daysUntil, todayInput, weekdayRu } from '@/lib/time/dates'

function DateField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label className="block min-w-0 text-sm">
      <span className="text-neutral-600">{label}</span>
      <input
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
      />
    </label>
  )
}

export default function DayCounter() {
  const [from, setFrom] = useState(todayInput())
  const [to, setTo] = useState('')
  const [base, setBase] = useState(todayInput())
  const [shift, setShift] = useState('30')
  const [target, setTarget] = useState('')

  const difference = dayDifference(from, to)
  const absoluteDays = Math.abs(difference)
  const weeks = Math.floor(absoluteDays / 7)
  const restDays = absoluteDays % 7

  const shifted = addDays(base, parseNumber(shift))
  const until = daysUntil(target)

  return (
    <div className="max-w-3xl space-y-5">
      <section className="space-y-3 rounded border border-neutral-300 p-3">
        <h2 className="text-sm font-semibold">Сколько дней между датами</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <DateField label="От" value={from} onChange={setFrom} />
          <DateField label="До" value={to} onChange={setTo} />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <p className="text-xs text-neutral-500">Дней</p>
            <p className="text-lg font-semibold">{Number.isFinite(difference) ? formatNumber(difference, 0) : '—'}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Недель и дней</p>
            <p className="text-sm font-semibold">
              {Number.isFinite(difference)
                ? `${formatNumber(weeks, 0)} нед. ${formatNumber(restDays, 0)} дн.`
                : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Включая оба дня</p>
            <p className="text-sm font-semibold">
              {Number.isFinite(difference) ? formatNumber(absoluteDays + 1, 0) : '—'}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3 rounded border border-neutral-300 p-3">
        <h2 className="text-sm font-semibold">Прибавить или вычесть дни</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <DateField label="Начальная дата" value={base} onChange={setBase} />
          <NumberField
            label="Дней (минус — вычесть)"
            value={shift}
            onChange={setShift}
            step="1"
          />
        </div>
        <div>
          <p className="text-xs text-neutral-500">Результат</p>
          <p className="text-lg font-semibold">{shifted || '—'}</p>
          {shifted ? <p className="text-sm text-neutral-600">{weekdayRu(shifted)}</p> : null}
        </div>
      </section>

      <section className="space-y-3 rounded border border-neutral-300 p-3">
        <h2 className="text-sm font-semibold">Сколько осталось до даты</h2>
        <DateField label="Дата" value={target} onChange={setTarget} />
        <div>
          <p className="text-xs text-neutral-500">От сегодняшнего дня</p>
          <p className="text-lg font-semibold">
            {Number.isFinite(until) ? `${formatNumber(until, 0)} дн.` : '—'}
          </p>
          {Number.isFinite(until) && until < 0 ? (
            <p className="text-sm text-neutral-600">Дата уже прошла.</p>
          ) : null}
        </div>
      </section>
    </div>
  )
}
