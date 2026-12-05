import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatMoney, parseNumber } from '@/lib/format'
import { bestOption, effectivePrices, type OptionKey } from './calc'

const OPTION_LABELS: Record<OptionKey, string> = {
  discount: 'скидка',
  cashback: 'кэшбэк',
  installment: 'рассрочка',
}

const OPTION_TITLES: Record<OptionKey, string> = {
  discount: 'Со скидкой',
  cashback: 'С кэшбэком',
  installment: 'В рассрочку',
}

function savingsText(value: number, base: number): string {
  if (!Number.isFinite(value) || !Number.isFinite(base)) return '—'
  return formatMoney(base - value)
}

export default function DiscountCashback() {
  const [priceInput, setPriceInput] = useState('')
  const [discountInput, setDiscountInput] = useState('')
  const [cashbackInput, setCashbackInput] = useState('')
  const [monthsInput, setMonthsInput] = useState('')
  const [rateInput, setRateInput] = useState('')

  const price = parseNumber(priceInput)
  const deal = effectivePrices(
    price,
    parseNumber(discountInput),
    parseNumber(cashbackInput),
    parseNumber(monthsInput),
    parseNumber(rateInput),
  )
  const options: { key: OptionKey; value: number }[] = [
    { key: 'discount', value: deal.discount },
    { key: 'cashback', value: deal.cashback },
    { key: 'installment', value: deal.installment },
  ]
  const finiteValues = options.map((option) => option.value).filter((value) => Number.isFinite(value))
  const minValue = finiteValues.length > 0 ? Math.min(...finiteValues) : Number.NaN
  const tied = finiteValues.filter((value) => Math.abs(value - minValue) < 0.005).length > 1
  const best = bestOption(deal)
  const verdict = best
    ? tied
      ? 'Варианты равнозначны'
      : `Выгоднее: ${OPTION_LABELS[best]}`
    : '—'

  return (
    <div className="max-w-2xl space-y-4">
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
          Скидка, %
          <input
            inputMode="decimal"
            value={discountInput}
            onChange={(event) => setDiscountInput(event.target.value)}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          Кэшбэк, %
          <input
            inputMode="decimal"
            value={cashbackInput}
            onChange={(event) => setCashbackInput(event.target.value)}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          Рассрочка, мес (0 — нет)
          <input
            inputMode="decimal"
            value={monthsInput}
            onChange={(event) => setMonthsInput(event.target.value)}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          Ставка вклада, % годовых
          <input
            inputMode="decimal"
            value={rateInput}
            onChange={(event) => setRateInput(event.target.value)}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
      </div>

      <div aria-live="polite" className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          {options.map((option) => {
            const active =
              Number.isFinite(option.value) &&
              Math.abs(option.value - minValue) < 0.005 &&
              (tied || best === option.key)
            return (
              <div
                key={option.key}
                className={
                  active
                    ? 'rounded border-2 border-green-500 bg-green-50 p-3'
                    : 'rounded border border-neutral-300 p-3'
                }
              >
                <div className="text-sm text-neutral-600">{OPTION_TITLES[option.key]}</div>
                <div className="mt-1 font-semibold break-all">{formatMoney(option.value)}</div>
                <div className="mt-1 text-xs text-neutral-600">
                  Экономия: {savingsText(option.value, price)}
                </div>
              </div>
            )
          })}
        </div>

        <div className="rounded border border-neutral-300 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold break-words">{verdict}</span>
            {best ? <CopyButton text={verdict} label="Копировать вердикт" /> : null}
          </div>
          <p className="mt-2 text-xs text-neutral-600">
            Эффективная цена — сколько вы реально платите с учётом скидки, кэшбэка или рассрочки,
            в сегодняшних деньгах.
          </p>
        </div>
      </div>
    </div>
  )
}
