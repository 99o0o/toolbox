import { useState } from 'react'
import NumberField from '@/components/NumberField'
import { formatMoney, formatNumber, parseNumber } from '@/lib/format'
import { electricityCost } from '@/lib/home/electricity'

export default function Electricity() {
  const [power, setPower] = useState('1000')
  const [hours, setHours] = useState('2')
  const [days, setDays] = useState('30')
  const [tariff, setTariff] = useState('5')

  const result = electricityCost(
    parseNumber(power),
    parseNumber(hours),
    parseNumber(days),
    parseNumber(tariff),
  )
  const ready = [power, hours, days, tariff].every((value) => value.trim() !== '')

  const stats = [
    { label: 'В день', value: `${formatNumber(result.kwhPerDay, 2)} кВт·ч` },
    { label: 'В месяц', value: `${formatNumber(result.kwhPerMonth, 2)} кВт·ч` },
    { label: 'Стоимость в день', value: formatMoney(result.costPerDay, 'RUB') },
    { label: 'Стоимость в месяц', value: formatMoney(result.costPerMonth, 'RUB') },
    { label: 'Стоимость в год', value: formatMoney(result.costPerYear, 'RUB') },
  ]

  return (
    <div className="max-w-2xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Мощность прибора, Вт" value={power} onChange={setPower} />
        <NumberField label="Часов в день" value={hours} onChange={setHours} step="0.1" />
        <NumberField label="Дней в месяце" value={days} onChange={setDays} />
        <NumberField label="Тариф, ₽ за кВт·ч" value={tariff} onChange={setTariff} step="0.01" />
      </div>

      <div className="grid grid-cols-2 gap-3 rounded border border-neutral-300 p-3 sm:grid-cols-3">
        {stats.map((item) => (
          <div key={item.label}>
            <p className="text-xs text-neutral-500">{item.label}</p>
            <p className="text-sm font-semibold break-words">{ready ? item.value : '—'}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-neutral-500">
        Расчёт по номинальной мощности. Если прибор работает в разных режимах, посчитайте каждый
        режим отдельно и сложите.
      </p>
    </div>
  )
}
