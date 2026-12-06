import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import PaymentSchedule from '@/components/PaymentSchedule'
import { formatMoney, formatPercent, parseNumber } from '@/lib/format'
import { calculateLoan, type PaymentType } from '@/lib/finance/loan'

const INPUT_CLASS = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1'
const CARD_CLASS = 'rounded border border-neutral-300 p-3'

export default function LoanCalculator() {
  const [amount, setAmount] = useState('1000000')
  const [rate, setRate] = useState('12')
  const [months, setMonths] = useState('12')
  const [type, setType] = useState<PaymentType>('annuity')

  const result = calculateLoan({
    amount: parseNumber(amount),
    annualRate: parseNumber(rate),
    months: parseNumber(months),
    type,
  })

  const summary = result
    ? type === 'annuity'
      ? `Кредит ${formatMoney(parseNumber(amount))}: платёж ${formatMoney(result.monthlyPayment)}, всего ${formatMoney(result.totalPayment)}, переплата ${formatMoney(result.totalInterest)}`
      : `Кредит ${formatMoney(parseNumber(amount))}: первый платёж ${formatMoney(result.firstPayment)}, последний ${formatMoney(result.lastPayment)}, переплата ${formatMoney(result.totalInterest)}`
    : ''

  return (
    <div className="max-w-3xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Сумма кредита, ₽
          <input
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className={INPUT_CLASS}
          />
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
          Срок, месяцев
          <input
            inputMode="numeric"
            value={months}
            onChange={(event) => setMonths(event.target.value)}
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm">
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

      {result ? (
        <>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {type === 'annuity' ? (
              <div className={CARD_CLASS}>
                <div className="text-xs text-neutral-600">Платёж в месяц</div>
                <div className="text-lg font-semibold break-all">
                  {formatMoney(result.monthlyPayment)}
                </div>
              </div>
            ) : (
              <>
                <div className={CARD_CLASS}>
                  <div className="text-xs text-neutral-600">Первый платёж</div>
                  <div className="text-lg font-semibold break-all">
                    {formatMoney(result.firstPayment)}
                  </div>
                </div>
                <div className={CARD_CLASS}>
                  <div className="text-xs text-neutral-600">Последний платёж</div>
                  <div className="text-lg font-semibold break-all">
                    {formatMoney(result.lastPayment)}
                  </div>
                </div>
              </>
            )}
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
              <div className="text-xs text-neutral-500">
                {formatPercent(result.totalInterest / parseNumber(amount))} от суммы
              </div>
            </div>
          </div>

          <CopyButton text={summary} />

          <PaymentSchedule rows={result.schedule} />
        </>
      ) : (
        <p className="text-sm text-neutral-500">
          Введите сумму, ставку и срок больше нуля — покажу платёж и график.
        </p>
      )}
    </div>
  )
}
