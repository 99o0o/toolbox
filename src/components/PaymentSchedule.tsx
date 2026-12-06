import { formatNumber } from '@/lib/format'

export type ScheduleRow = {
  month: number
  payment: number
  principal: number
  interest: number
  balance: number
}

function money(value: number): string {
  return `${formatNumber(value, 0)} ₽`
}

export default function PaymentSchedule({ rows }: { rows: ScheduleRow[] }) {
  if (rows.length === 0) return null

  return (
    <div className="max-h-72 overflow-auto rounded border border-neutral-300">
      <table className="w-full min-w-[430px] text-xs tabular-nums">
        <thead className="sticky top-0 bg-neutral-100 text-left">
          <tr>
            <th className="px-2 py-1 font-medium">Месяц</th>
            <th className="px-2 py-1 font-medium">Платёж</th>
            <th className="px-2 py-1 font-medium">Долг</th>
            <th className="px-2 py-1 font-medium">Проценты</th>
            <th className="px-2 py-1 font-medium">Остаток</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.month} className="border-t border-neutral-200">
              <td className="px-2 py-1">{row.month}</td>
              <td className="px-2 py-1">{money(row.payment)}</td>
              <td className="px-2 py-1">{money(row.principal)}</td>
              <td className="px-2 py-1">{money(row.interest)}</td>
              <td className="px-2 py-1">{money(row.balance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
