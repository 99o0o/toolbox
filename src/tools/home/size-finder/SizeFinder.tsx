import { useState } from 'react'
import NumberField from '@/components/NumberField'
import { formatNumber, parseNumber } from '@/lib/format'
import {
  findClothingByMeasurements,
  findRingByCircumference,
  findRingByDiameter,
  findShoeByFootLength,
} from '@/lib/home/sizeFinder'
import type { ClothingKind, ShoeKind } from '@/lib/home/sizes'

type Tab = 'clothing' | 'shoes' | 'rings'

const TABS: { id: Tab; label: string }[] = [
  { id: 'clothing', label: 'Одежда' },
  { id: 'shoes', label: 'Обувь' },
  { id: 'rings', label: 'Кольцо' },
]

const SELECT = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm'

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-xs text-neutral-500">{label}</span>
      <p className="text-sm font-medium">{value}</p>
    </div>
  )
}

export default function SizeFinder() {
  const [tab, setTab] = useState<Tab>('clothing')
  const [clothingKind, setClothingKind] = useState<ClothingKind>('women')
  const [chest, setChest] = useState('')
  const [waist, setWaist] = useState('')
  const [hips, setHips] = useState('')
  const [shoeKind, setShoeKind] = useState<ShoeKind>('women')
  const [foot, setFoot] = useState('')
  const [ringMode, setRingMode] = useState<'circumference' | 'diameter'>('circumference')
  const [ringValue, setRingValue] = useState('')

  const clothing = findClothingByMeasurements(
    clothingKind,
    parseNumber(chest),
    parseNumber(waist),
    parseNumber(hips),
  )
  const clothingReady = [chest, waist, hips].every((value) => value.trim() !== '')

  const shoe = findShoeByFootLength(shoeKind, parseNumber(foot))
  const shoeReady = foot.trim() !== ''

  const ringNumber = parseNumber(ringValue)
  const ring =
    ringMode === 'circumference'
      ? findRingByCircumference(ringNumber)
      : findRingByDiameter(ringNumber)
  const ringReady = ringValue.trim() !== ''

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Что подбираем">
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

      {tab === 'clothing' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            <label className="block text-sm">
              <span className="text-neutral-600">Кому</span>
              <select
                value={clothingKind}
                onChange={(event) => setClothingKind(event.target.value as ClothingKind)}
                className={SELECT}
              >
                <option value="women">Женское</option>
                <option value="men">Мужское</option>
              </select>
            </label>
            <NumberField label="Грудь, см" value={chest} onChange={setChest} />
            <NumberField label="Талия, см" value={waist} onChange={setWaist} />
            <NumberField label="Бёдра, см" value={hips} onChange={setHips} />
          </div>
          <div className="rounded border border-neutral-300 p-3">
            {!clothingReady ? (
              <p className="text-sm text-neutral-500">Введите три мерки в сантиметрах.</p>
            ) : !clothing ? (
              <p className="text-sm text-red-700">Проверьте мерки.</p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <Row label="RU" value={String(clothing.row.ru)} />
                  <Row label="EU" value={String(clothing.row.eu)} />
                  <Row label="US" value={String(clothing.row.us)} />
                  <Row label="UK" value={String(clothing.row.uk)} />
                  <Row label="INT" value={clothing.row.intl} />
                </div>
                <p className="mt-2 text-xs text-neutral-500">
                  Грудь {clothing.row.chest[0]}–{clothing.row.chest[1]} см, талия{' '}
                  {clothing.row.waist[0]}–{clothing.row.waist[1]} см, бёдра{' '}
                  {clothing.row.hips[0]}–{clothing.row.hips[1]} см.
                </p>
                {!clothing.exact ? (
                  <p className="mt-1 text-sm text-amber-700">
                    Мерки между размерами — показан ближайший.
                  </p>
                ) : null}
              </>
            )}
          </div>
        </>
      ) : null}

      {tab === 'shoes' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-sm">
              <span className="text-neutral-600">Кому</span>
              <select
                value={shoeKind}
                onChange={(event) => setShoeKind(event.target.value as ShoeKind)}
                className={SELECT}
              >
                <option value="women">Женская</option>
                <option value="men">Мужская</option>
              </select>
            </label>
            <NumberField label="Длина стопы, см" value={foot} onChange={setFoot} step="0.1" />
          </div>
          <div className="rounded border border-neutral-300 p-3">
            {!shoeReady ? (
              <p className="text-sm text-neutral-500">Измерьте стопу от пятки до кончика пальцев.</p>
            ) : !shoe ? (
              <p className="text-sm text-red-700">Проверьте длину стопы.</p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <Row label="RU" value={String(shoe.row.ru)} />
                  <Row label="EU" value={String(shoe.row.eu)} />
                  <Row label="US" value={String(shoe.row.us)} />
                  <Row label="UK" value={String(shoe.row.uk)} />
                  <Row label="Стопа" value={`${formatNumber(shoe.row.footCm, 1)} см`} />
                </div>
                {shoe.differenceCm > 0.3 ? (
                  <p className="mt-1 text-sm text-amber-700">
                    До ближайшего размера {formatNumber(shoe.differenceCm, 1)} см — примерьте два.
                  </p>
                ) : null}
              </>
            )}
          </div>
        </>
      ) : null}

      {tab === 'rings' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-sm">
              <span className="text-neutral-600">Что известно</span>
              <select
                value={ringMode}
                onChange={(event) =>
                  setRingMode(event.target.value as 'circumference' | 'diameter')
                }
                className={SELECT}
              >
                <option value="circumference">Обхват пальца, мм</option>
                <option value="diameter">Диаметр кольца, мм</option>
              </select>
            </label>
            <NumberField label="Значение, мм" value={ringValue} onChange={setRingValue} step="0.1" />
          </div>
          <div className="rounded border border-neutral-300 p-3">
            {!ringReady ? (
              <p className="text-sm text-neutral-500">
                Обхват измеряйте ниткой по пальцу, диаметр — линейкой по кольцу.
              </p>
            ) : !ring ? (
              <p className="text-sm text-red-700">Проверьте значение.</p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Row label="Диаметр" value={`${formatNumber(ring.row.diameterMm, 1)} мм`} />
                  <Row label="Обхват" value={`${formatNumber(ring.row.circumferenceMm, 1)} мм`} />
                  <Row label="US" value={String(ring.row.us)} />
                  <Row label="EU" value={String(ring.row.eu)} />
                </div>
                {ring.differenceMm > 0.3 ? (
                  <p className="mt-1 text-sm text-amber-700">
                    Ближайший размер отличается на {formatNumber(ring.differenceMm, 1)} мм.
                  </p>
                ) : null}
              </>
            )}
          </div>
        </>
      ) : null}
    </div>
  )
}
