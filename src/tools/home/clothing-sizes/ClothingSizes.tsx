import { useState } from 'react'
import type { ClothingSystem, RingSystem, ShoeSystem } from '@/data/sizes'
import { formatNumber } from '@/lib/format'
import {
  clothingRows,
  findClothingSize,
  findRing,
  findShoeSize,
  shoeRows,
  type ClothingKind,
  type ShoeKind,
} from '@/lib/home/sizes'

type Tab = ClothingKind | 'shoes' | 'rings'

const TABS: { id: Tab; label: string }[] = [
  { id: 'women', label: 'Женское' },
  { id: 'men', label: 'Мужское' },
  { id: 'shoes', label: 'Обувь' },
  { id: 'rings', label: 'Кольца' },
]

const CLOTHING_SYSTEMS: { id: ClothingSystem; label: string }[] = [
  { id: 'ru', label: 'RU' },
  { id: 'eu', label: 'EU' },
  { id: 'us', label: 'US' },
  { id: 'uk', label: 'UK' },
  { id: 'intl', label: 'INT' },
]

const SHOE_SYSTEMS: { id: ShoeSystem; label: string }[] = [
  { id: 'ru', label: 'RU' },
  { id: 'eu', label: 'EU' },
  { id: 'us', label: 'US' },
  { id: 'uk', label: 'UK' },
  { id: 'foot', label: 'Стопа, см' },
]

const RING_SYSTEMS: { id: RingSystem; label: string }[] = [
  { id: 'diameter', label: 'Диаметр, мм' },
  { id: 'circumference', label: 'Обхват, мм' },
  { id: 'us', label: 'US' },
  { id: 'eu', label: 'EU' },
]

const SELECT = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm'

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-neutral-500">{label}</dt>
      <dd className="text-sm font-medium break-words">{value}</dd>
    </div>
  )
}

function range([min, max]: [number, number]): string {
  return `${formatNumber(min, 1)}–${formatNumber(max, 1)} см`
}

export default function ClothingSizes() {
  const [tab, setTab] = useState<Tab>('women')
  const [system, setSystem] = useState<ClothingSystem>('ru')
  const [value, setValue] = useState('')
  const [shoeKind, setShoeKind] = useState<ShoeKind>('women')
  const [shoeSystem, setShoeSystem] = useState<ShoeSystem>('ru')
  const [shoeValue, setShoeValue] = useState('')
  const [ringSystem, setRingSystem] = useState<RingSystem>('diameter')
  const [ringValue, setRingValue] = useState('')

  const kind: ClothingKind = tab === 'men' ? 'men' : 'women'
  const clothing = clothingRows(kind)
  const clothingOptions =
    system === 'intl'
      ? [...new Set(clothing.map((row) => row.intl))]
      : clothing.map((row) => String(row[system]))
  const clothingValue = clothingOptions.includes(value) ? value : clothingOptions[0]
  const clothingRow = findClothingSize(kind, system, clothingValue)

  const shoes = shoeRows(shoeKind)
  const shoeKey = shoeSystem === 'foot' ? 'footCm' : shoeSystem
  const shoeOptions = shoes.map((row) => String(row[shoeKey]))
  const currentShoe = shoeOptions.includes(shoeValue) ? shoeValue : shoeOptions[0]
  const shoeRow = findShoeSize(shoeKind, shoeSystem, currentShoe)

  const ringOptions = (() => {
    if (ringSystem === 'diameter') return ['15', '15.5', '16', '16.5', '17', '17.5', '18', '18.5', '19', '19.5', '20', '20.5', '21', '21.5', '22']
    if (ringSystem === 'circumference') return ['47.1', '48.7', '50.3', '51.8', '53.4', '55', '56.5', '58.1', '59.7', '61.3', '62.8', '64.4', '66', '67.5', '69.1']
    if (ringSystem === 'us') return ['4', '4.5', '5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '10', '10.5', '11', '12', '12.5']
    return ['47', '49', '50', '52', '53', '55', '57', '58', '60', '61', '63', '64', '66', '68', '69']
  })()
  const currentRing = ringOptions.includes(ringValue) ? ringValue : ringOptions[0]
  const ringRow = findRing(ringSystem, currentRing)

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Тип размера">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={
              tab === item.id
                ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white'
                : 'rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100'
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {(tab === 'women' || tab === 'men') && clothingRow ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-neutral-600">Система</span>
              <select
                value={system}
                onChange={(event) => {
                  setSystem(event.target.value as ClothingSystem)
                  setValue('')
                }}
                className={SELECT}
              >
                {CLOTHING_SYSTEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-neutral-600">Размер</span>
              <select value={clothingValue} onChange={(event) => setValue(event.target.value)} className={SELECT}>
                {clothingOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <dl className="grid grid-cols-2 gap-3 rounded border border-neutral-300 p-3 sm:grid-cols-5">
            <Info label="RU" value={String(clothingRow.ru)} />
            <Info label="EU" value={String(clothingRow.eu)} />
            <Info label="US" value={String(clothingRow.us)} />
            <Info label="UK" value={String(clothingRow.uk)} />
            <Info label="INT" value={clothingRow.intl} />
          </dl>
          <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
            <Info label="Грудь" value={range(clothingRow.chest)} />
            <Info label="Талия" value={range(clothingRow.waist)} />
            <Info label="Бёдра" value={range(clothingRow.hips)} />
          </dl>
        </>
      ) : null}

      {tab === 'shoes' && shoeRow ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-sm">
              <span className="text-neutral-600">Кому</span>
              <select
                value={shoeKind}
                onChange={(event) => {
                  setShoeKind(event.target.value as ShoeKind)
                  setShoeValue('')
                }}
                className={SELECT}
              >
                <option value="women">Женская</option>
                <option value="men">Мужская</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-neutral-600">Система</span>
              <select
                value={shoeSystem}
                onChange={(event) => {
                  setShoeSystem(event.target.value as ShoeSystem)
                  setShoeValue('')
                }}
                className={SELECT}
              >
                {SHOE_SYSTEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-neutral-600">Размер</span>
              <select value={currentShoe} onChange={(event) => setShoeValue(event.target.value)} className={SELECT}>
                {shoeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <dl className="grid grid-cols-2 gap-3 rounded border border-neutral-300 p-3 sm:grid-cols-5">
            <Info label="RU" value={String(shoeRow.ru)} />
            <Info label="EU" value={String(shoeRow.eu)} />
            <Info label="US" value={String(shoeRow.us)} />
            <Info label="UK" value={String(shoeRow.uk)} />
            <Info label="Стопа" value={`${formatNumber(shoeRow.footCm, 1)} см`} />
          </dl>
        </>
      ) : null}

      {tab === 'rings' && ringRow ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-neutral-600">Система</span>
              <select
                value={ringSystem}
                onChange={(event) => {
                  setRingSystem(event.target.value as RingSystem)
                  setRingValue('')
                }}
                className={SELECT}
              >
                {RING_SYSTEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-neutral-600">Размер</span>
              <select value={currentRing} onChange={(event) => setRingValue(event.target.value)} className={SELECT}>
                {ringOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <dl className="grid grid-cols-2 gap-3 rounded border border-neutral-300 p-3 sm:grid-cols-4">
            <Info label="Диаметр" value={`${formatNumber(ringRow.diameterMm, 1)} мм`} />
            <Info label="Обхват" value={`${formatNumber(ringRow.circumferenceMm, 1)} мм`} />
            <Info label="US" value={String(ringRow.us)} />
            <Info label="EU" value={String(ringRow.eu)} />
          </dl>
        </>
      ) : null}

      <p className="text-xs text-neutral-500">
        Таблицы ориентировочные: у разных производителей размеры отличаются на 1–2 пункта.
      </p>
    </div>
  )
}
