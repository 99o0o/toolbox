import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import NumberField from '@/components/NumberField'
import { UNIT_CATEGORIES, getUnitCategory, type UnitCategoryId } from '@/data/units'
import { formatNumber, parseNumber } from '@/lib/format'
import { convertUnit } from '@/lib/home/units'

const SELECT = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm'

export default function UnitConverter() {
  const [categoryId, setCategoryId] = useState<UnitCategoryId>('length')
  const [value, setValue] = useState('1')
  const [from, setFrom] = useState('m')
  const [to, setTo] = useState('cm')

  const category = getUnitCategory(categoryId)
  const result = convertUnit(parseNumber(value), categoryId, from, to)
  const unitFrom = category.units.find((unit) => unit.id === from)
  const unitTo = category.units.find((unit) => unit.id === to)
  const text = formatNumber(result, 6)
  const ready = value.trim() !== '' && Number.isFinite(result)

  const changeCategory = (id: UnitCategoryId) => {
    const next = getUnitCategory(id)
    setCategoryId(id)
    setFrom(next.units[0].id)
    setTo(next.units[1]?.id ?? next.units[0].id)
  }

  const swap = () => {
    setFrom(to)
    setTo(from)
  }

  return (
    <div className="max-w-2xl space-y-4">
      <label className="block text-sm">
        <span className="text-neutral-600">Что переводим</span>
        <select
          value={categoryId}
          onChange={(event) => changeCategory(event.target.value as UnitCategoryId)}
          className={SELECT}
        >
          {UNIT_CATEGORIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>

      <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto_1fr]">
        <NumberField label="Значение" value={value} onChange={setValue} />
        <label className="block text-sm">
          <span className="text-neutral-600">Из</span>
          <select value={from} onChange={(event) => setFrom(event.target.value)} className={SELECT}>
            {category.units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.title} ({unit.short})
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={swap}
          aria-label="Поменять единицы местами"
          className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100"
        >
          ⇄
        </button>
        <label className="block text-sm">
          <span className="text-neutral-600">В</span>
          <select value={to} onChange={(event) => setTo(event.target.value)} className={SELECT}>
            {category.units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.title} ({unit.short})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="rounded border border-neutral-300 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-neutral-600">Результат</span>
          {ready ? <CopyButton text={`${text} ${unitTo?.short ?? ''}`} /> : null}
        </div>
        <p className="mt-1 text-2xl font-semibold break-all">
          {ready ? `${text} ${unitTo?.short ?? ''}` : '—'}
        </p>
        {ready && unitFrom && unitTo ? (
          <p className="mt-1 text-xs text-neutral-500">
            1 {unitFrom.short} ={' '}
            {formatNumber(convertUnit(1, categoryId, from, to), 6)} {unitTo.short}
          </p>
        ) : null}
        {value.trim() && !Number.isFinite(result) ? (
          <p role="alert" className="mt-1 text-sm text-red-700">
            Проверьте значение и единицы.
          </p>
        ) : null}
      </div>
    </div>
  )
}
