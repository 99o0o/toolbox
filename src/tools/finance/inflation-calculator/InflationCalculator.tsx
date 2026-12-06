import { useEffect, useState } from 'react'
import CopyButton from '@/components/CopyButton'
import {
  COUNTRY_CURRENCY,
  COUNTRY_LABEL,
  INFLATION_YEARS,
  type InflationCountry,
} from '@/data/inflation'
import { formatNumber, formatPercent, parseNumber } from '@/lib/format'
import { loadRates } from '@/services/rates'
import { convertAmount, cumulativeFactor, cumulativePercent } from './calc'

const YEARS = Array.from(
  { length: INFLATION_YEARS.max - INFLATION_YEARS.min + 1 },
  (_, index) => INFLATION_YEARS.min + index,
)

const COUNTRIES: InflationCountry[] = ['ru', 'us']

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('ru-RU')
}

export default function InflationCalculator() {
  const [country, setCountry] = useState<InflationCountry>('ru')
  const [amountInput, setAmountInput] = useState('')
  const [fromYear, setFromYear] = useState(2010)
  const [toYear, setToYear] = useState(2025)
  const [usdRate, setUsdRate] = useState<{ value: number; date: string } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    void loadRates(controller.signal).then((result) => {
      if (controller.signal.aborted || !result) return
      const value = result.rates.rubPerUnit.USD
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        setUsdRate({ value, date: result.rates.date })
      }
    })
    return () => controller.abort()
  }, [])

  const amount = parseNumber(amountInput)
  const factor = cumulativeFactor(country, fromYear, toYear)
  const total = convertAmount(amount, country, fromYear, toYear)
  const percent = cumulativePercent(country, fromYear, toYear)
  const currency = COUNTRY_CURRENCY[country]

  const totalText = Number.isFinite(total) ? `${formatNumber(total, 2)} ${currency.symbol}` : '—'
  const percentText = Number.isFinite(percent) ? formatPercent(percent / 100, 2) : '—'
  const factorText = Number.isFinite(factor) ? formatNumber(factor, 4) : '—'
  const rubText =
    country === 'us' && usdRate && Number.isFinite(total)
      ? `${formatNumber(total * usdRate.value, 0)} ₽`
      : null

  return (
    <div className="max-w-xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Страна
          <select
            value={country}
            onChange={(event) => setCountry(event.target.value as InflationCountry)}
            className="mt-1 block w-full rounded border border-neutral-300 bg-white px-2 py-1"
          >
            {COUNTRIES.map((item) => (
              <option key={item} value={item}>
                {COUNTRY_LABEL[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Сумма, {currency.symbol}
          <input
            inputMode="decimal"
            value={amountInput}
            onChange={(event) => setAmountInput(event.target.value)}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          Год «из»
          <select
            value={fromYear}
            onChange={(event) => setFromYear(Number(event.target.value))}
            className="mt-1 block w-full rounded border border-neutral-300 bg-white px-2 py-1"
          >
            {YEARS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Год «в»
          <select
            value={toYear}
            onChange={(event) => setToYear(Number(event.target.value))}
            className="mt-1 block w-full rounded border border-neutral-300 bg-white px-2 py-1"
          >
            {YEARS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        type="button"
        onClick={() => {
          setFromYear(toYear)
          setToYear(fromYear)
        }}
        className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100"
      >
        ⇄ Поменять годы
      </button>

      <div aria-live="polite" className="rounded border border-neutral-300 p-3">
        <div className="text-sm text-neutral-600">Итог</div>
        <div className="mt-1 text-2xl font-semibold break-all">{totalText}</div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-600">
          <span>Инфляция: {percentText}</span>
          <span>в {factorText} раз</span>
        </div>
        {rubText && usdRate ? (
          <p className="mt-2 text-sm text-neutral-600">
            ≈ {rubText} по курсу на {formatDate(usdRate.date)}
          </p>
        ) : null}
        {Number.isFinite(total) ? (
          <div className="mt-2">
            <CopyButton text={totalText} label="Копировать итог" />
          </div>
        ) : null}
      </div>
    </div>
  )
}
