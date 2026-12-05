import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber, formatPercent, parseNumber } from '@/lib/format'
import { incomeShare, savingMonths, workDays, workHours } from './calc'

function withUnit(value: number, unit: string, digits = 1): string {
  if (!Number.isFinite(value)) return '—'
  return `${formatNumber(value, digits)} ${unit}`
}

type RowProps = {
  label: string
  value: string
}

function Row({ label, value }: RowProps) {
  return (
    <div className="rounded border border-neutral-300 p-3">
      <dt className="text-sm text-neutral-600">{label}</dt>
      <dd className="mt-1 text-lg font-semibold break-all">{value}</dd>
    </div>
  )
}

export default function LifeCost() {
  const [priceInput, setPriceInput] = useState('')
  const [incomeInput, setIncomeInput] = useState('')
  const [expensesInput, setExpensesInput] = useState('')

  const price = parseNumber(priceInput)
  const income = parseNumber(incomeInput)
  const expenses = expensesInput.trim() === '' ? 0 : parseNumber(expensesInput)

  const hours = workHours(price, income)
  const days = workDays(price, income)
  const months = savingMonths(price, income, expenses)
  const share = incomeShare(price, income)

  const free = income - expenses
  const noSavings = Number.isFinite(free) && free <= 0

  const hoursText = withUnit(hours, 'ч')
  const daysText = withUnit(days, 'дн.')
  const monthsText = withUnit(months, 'мес.', 2)
  const shareText = formatPercent(share)

  const summary = `Часы: ${hoursText}; дни: ${daysText}; накопления: ${monthsText}; доля дохода: ${shareText}`

  return (
    <div className="max-w-xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Цена, ₽
          <input
            inputMode="decimal"
            value={priceInput}
            onChange={(event) => setPriceInput(event.target.value)}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          Доход в месяц, ₽
          <input
            inputMode="decimal"
            value={incomeInput}
            onChange={(event) => setIncomeInput(event.target.value)}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          Обязательные расходы в месяц, ₽
          <input
            inputMode="decimal"
            value={expensesInput}
            onChange={(event) => setExpensesInput(event.target.value)}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
      </div>

      <div aria-live="polite" className="space-y-3">
        <dl className="grid gap-3 sm:grid-cols-2">
          <Row label="Часы работы (160 ч/мес)" value={hoursText} />
          <Row label="Рабочие дни (8 ч)" value={daysText} />
          <Row label="Месяцы накоплений" value={monthsText} />
          <Row label="Доля месячного дохода" value={shareText} />
        </dl>

        {noSavings ? (
          <p className="text-sm text-amber-700">Свободных денег нет — откладывать нечего.</p>
        ) : null}

        <div>
          <CopyButton text={summary} label="Копировать итог" />
        </div>
      </div>
    </div>
  )
}
