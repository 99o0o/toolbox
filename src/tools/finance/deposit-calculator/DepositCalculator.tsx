import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatMoney, formatNumber, formatPercent, parseNumber } from '@/lib/format'
import { calculateDeposit, type Capitalization } from '@/lib/finance/deposit'

const INPUT_CLASS = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1'
const CARD_CLASS = 'rounded border border-neutral-300 p-3'

function money(value: number): string {
  return `${formatNumber(value, 0)} ₽`
}

export default function DepositCalculator() {
  const [amount, setAmount] = useState('100000')
  const [rate, setRate] = useState('12')
  const [months, setMonths] = useState('12')
  const [topUp, setTopUp] = useState('0')
  const [capitalization, setCapitalization] = useState<Capitalization>('monthly')

  const result = calculateDeposit({
    amount: parseNumber(amount),
    annualRate: parseNumber(rate),
    months: parseNumber(months),
    monthlyTopUp: topUp.trim() === '' ? 0 : parseNumber(topUp),
    capitalization,
  })

  const summary = result
    ? `Вклад: внесено ${formatMoney(result.contributions)}, проценты ${formatMoney(result.interest)}, итог ${formatMoney(result.finalAmount)}`
    : ''

  return (
    <div className="max-w-3xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Сумма вклада, ₽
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
          Пополнение в месяц, ₽
          <input
            inputMode="decimal"
            value={topUp}
            onChange={(event) => setTopUp(event.target.value)}
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          Капитализация
          <select
            value={capitalization}
            onChange={(event) => setCapitalization(event.target.value as Capitalization)}
            className={INPUT_CLASS}
          >
            <option value="monthly">Ежемесячно</option>
            <option value="quarterly">Раз в квартал</option>
            <option value="none">Без капитализации</option>
          </select>
        </label>
      </div>

      {result ? (
        <>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <div className={CARD_CLASS}>
              <div className="text-xs text-neutral-600">Итог</div>
              <div className="text-lg font-semibold break-all">{formatMoney(result.finalAmount)}</div>
            </div>
            <div className={CARD_CLASS}>
              <div className="text-xs text-neutral-600">Проценты</div>
              <div className="text-lg font-semibold break-all">{formatMoney(result.interest)}</div>
            </div>
            <div className={CARD_CLASS}>
              <div className="text-xs text-neutral-600">Внесено</div>
              <div className="text-lg font-semibold break-all">
                {formatMoney(result.contributions)}
              </div>
            </div>
            <div className={CARD_CLASS}>
              <div className="text-xs text-neutral-600">Доходность за срок</div>
              <div className="text-lg font-semibold">{formatPercent(result.yieldRate)}</div>
            </div>
          </div>

          <CopyButton text={summary} />

          <div className="max-h-72 overflow-auto rounded border border-neutral-300">
            <table className="w-full min-w-[360px] text-xs tabular-nums">
              <thead className="sticky top-0 bg-neutral-100 text-left">
                <tr>
                  <th className="px-2 py-1 font-medium">Месяц</th>
                  <th className="px-2 py-1 font-medium">Пополнение</th>
                  <th className="px-2 py-1 font-medium">Проценты</th>
                  <th className="px-2 py-1 font-medium">Остаток</th>
                </tr>
              </thead>
              <tbody>
                {result.schedule.map((row) => (
                  <tr key={row.month} className="border-t border-neutral-200">
                    <td className="px-2 py-1">{row.month}</td>
                    <td className="px-2 py-1">{money(row.topUp)}</td>
                    <td className="px-2 py-1">{money(row.interest)}</td>
                    <td className="px-2 py-1">{money(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="text-sm text-neutral-500">
          Введите сумму, ставку и срок больше нуля — покажу итог и график.
        </p>
      )}
    </div>
  )
}
