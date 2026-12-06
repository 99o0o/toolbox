import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import PaymentSchedule from '@/components/PaymentSchedule'
import { formatMoney, formatPercent, parseNumber } from '@/lib/format'
import { calculateMortgage, type PaymentType } from '@/lib/finance/loan'

const INPUT_CLASS = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1'
const CARD_CLASS = 'rounded border border-neutral-300 p-3'

export default function MortgageCalculator() {
  const [price, setPrice] = useState('5000000')
  const [down, setDown] = useState('1000000')
  const [rate, setRate] = useState('12')
  const [years, setYears] = useState('20')
  const [type, setType] = useState<PaymentType>('annuity')

  const priceValue = parseNumber(price)
  const downValue = parseNumber(down)
  const months = Math.round(parseNumber(years) * 12)

  const result = calculateMortgage({
    price: priceValue,
    downPayment: downValue,
    annualRate: parseNumber(rate),
    months,
    type,
  })

  const downPercent =
    Number.isFinite(priceValue) && priceValue > 0 && Number.isFinite(downValue)
      ? downValue / priceValue
      : Number.NaN

  const setDownPercent = (percent: number) => {
    if (!Number.isFinite(priceValue) || priceValue <= 0) return
    setDown(String(Math.round((priceValue * percent) / 100)))
  }

  const summary = result
    ? `Ипотека ${formatMoney(result.price)}, взнос ${formatMoney(result.downPayment)}, ссуда ${formatMoney(result.loanAmount)}, платёж ${formatMoney(result.monthlyPayment)}, переплата ${formatMoney(result.totalInterest)}`
    : ''

  return (
    <div className="max-w-3xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Цена объекта, ₽
          <input
            inputMode="decimal"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm">
          Первый взнос, ₽
          <input
            inputMode="decimal"
            value={down}
            onChange={(event) => setDown(event.target.value)}
            className={INPUT_CLASS}
          />
          <span className="mt-1 block text-xs text-neutral-500">
            {Number.isFinite(downPercent) ? `${formatPercent(downPercent)} от цены` : '—'}
          </span>
        </label>
        <label className="block text-sm">
          Ставка, % годовых
          <input
            inputMode="decimal"
            value={rate}
            onChange={(event) => setRate(event.target.value)}
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm">
          Срок, лет
          <input
            inputMode="decimal"
            value={years}
            onChange={(event) => setYears(event.target.value)}
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          Тип платежа
          <select
            value={type}
            onChange={(event) => setType(event.target.value as PaymentType)}
            className={INPUT_CLASS}
          >
            <option value="annuity">Аннуитет</option>
            <option value="differentiated">Дифференцированный</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {[10, 15, 20, 30].map((percent) => (
          <button
            key={percent}
            type="button"
            onClick={() => setDownPercent(percent)}
            className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100"
          >
            Взнос {percent}%
          </button>
        ))}
      </div>

      {result ? (
        <>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <div className={CARD_CLASS}>
              <div className="text-xs text-neutral-600">Ссуда</div>
              <div className="text-lg font-semibold break-all">
                {formatMoney(result.loanAmount)}
              </div>
            </div>
            <div className={CARD_CLASS}>
              <div className="text-xs text-neutral-600">
                {type === 'annuity' ? 'Платёж в месяц' : 'Первый платёж'}
              </div>
              <div className="text-lg font-semibold break-all">
                {formatMoney(type === 'annuity' ? result.monthlyPayment : result.firstPayment)}
              </div>
              {type === 'differentiated' ? (
                <div className="text-xs text-neutral-500">
                  последний {formatMoney(result.lastPayment)}
                </div>
              ) : null}
            </div>
            <div className={CARD_CLASS}>
              <div className="text-xs text-neutral-600">Всего выплат</div>
              <div className="text-lg font-semibold break-all">
                {formatMoney(result.totalPayment)}
              </div>
            </div>
            <div className={CARD_CLASS}>
              <div className="text-xs text-neutral-600">Переплата</div>
              <div className="text-lg font-semibold break-all">
                {formatMoney(result.totalInterest)}
              </div>
            </div>
          </div>

          <CopyButton text={summary} />

          <PaymentSchedule rows={result.schedule} />
        </>
      ) : (
        <p className="text-sm text-neutral-500">
          Цена должна быть больше первого взноса, а ставка и срок — больше нуля.
        </p>
      )}
    </div>
  )
}
