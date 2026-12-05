import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatMoney, formatPercent, parseNumber } from '@/lib/format'
import {
  baseUnitLabel,
  compareUnitPrices,
  pricePerBase,
  UNIT_OPTIONS,
  type Unit,
  type UnitPrice,
} from './unitPrice'

type ProductInput = {
  price: string
  quantity: string
  unit: Unit
}

const INITIAL: ProductInput = { price: '', quantity: '', unit: 'кг' }

type ProductCardProps = {
  title: string
  value: ProductInput
  onChange: (next: ProductInput) => void
  unitPrice: UnitPrice
  highlight: boolean
}

function ProductCard({ title, value, onChange, unitPrice, highlight }: ProductCardProps) {
  const finite = Number.isFinite(unitPrice.perBase)
  const priceText = finite
    ? `${formatMoney(unitPrice.perBase)} / ${baseUnitLabel(unitPrice.dimension)}`
    : '—'

  return (
    <fieldset
      className={
        highlight
          ? 'rounded border-2 border-green-500 bg-green-50 p-3'
          : 'rounded border border-neutral-300 p-3'
      }
    >
      <legend className="px-1 text-sm font-medium">{title}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Цена, ₽
          <input
            inputMode="decimal"
            value={value.price}
            onChange={(event) => onChange({ ...value, price: event.target.value })}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          Количество
          <input
            inputMode="decimal"
            value={value.quantity}
            onChange={(event) => onChange({ ...value, quantity: event.target.value })}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          Единица
          <select
            value={value.unit}
            onChange={(event) => onChange({ ...value, unit: event.target.value as Unit })}
            className="mt-1 block w-full rounded border border-neutral-300 bg-white px-2 py-1"
          >
            {UNIT_OPTIONS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm text-neutral-600">Цена за единицу:</span>
        <span className="font-semibold break-all">{priceText}</span>
        {finite ? <CopyButton text={priceText} label="Копировать цену" /> : null}
      </div>
    </fieldset>
  )
}

export default function UnitPriceTool() {
  const [a, setA] = useState<ProductInput>(INITIAL)
  const [b, setB] = useState<ProductInput>({ ...INITIAL })

  const unitPriceA = pricePerBase(parseNumber(a.price), parseNumber(a.quantity), a.unit)
  const unitPriceB = pricePerBase(parseNumber(b.price), parseNumber(b.quantity), b.unit)
  const comparison = compareUnitPrices(unitPriceA, unitPriceB)

  const bothValid = Number.isFinite(unitPriceA.perBase) && Number.isFinite(unitPriceB.perBase)
  const sameDimension = unitPriceA.dimension === unitPriceB.dimension

  let verdict: string
  if (!bothValid) {
    verdict = 'Введите цену и количество для обоих товаров.'
  } else if (!sameDimension) {
    verdict = 'Разные единицы — цены показаны, но сравнить нельзя.'
  } else if (comparison.cheaper === 'tie') {
    verdict = 'Цена за единицу одинаковая.'
  } else if (comparison.cheaper === 'a') {
    verdict = `Выгоднее: товар 1 — на ${formatPercent(comparison.diffPercent / 100)} дешевле.`
  } else if (comparison.cheaper === 'b') {
    verdict = `Выгоднее: товар 2 — на ${formatPercent(comparison.diffPercent / 100)} дешевле.`
  } else {
    verdict = '—'
  }

  const highlightA = bothValid && sameDimension && comparison.cheaper === 'a'
  const highlightB = bothValid && sameDimension && comparison.cheaper === 'b'

  return (
    <div className="max-w-2xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <ProductCard
          title="Товар 1"
          value={a}
          onChange={setA}
          unitPrice={unitPriceA}
          highlight={highlightA}
        />
        <ProductCard
          title="Товар 2"
          value={b}
          onChange={setB}
          unitPrice={unitPriceB}
          highlight={highlightB}
        />
      </div>

      <div aria-live="polite" className="rounded border border-neutral-300 p-3">
        <div className="text-sm text-neutral-600">Вердикт</div>
        <p className="mt-1 font-medium break-words">{verdict}</p>
      </div>
    </div>
  )
}
