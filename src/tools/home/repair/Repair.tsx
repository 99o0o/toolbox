import { useState } from 'react'
import NumberField from '@/components/NumberField'
import { formatNumber, parseNumber } from '@/lib/format'
import { paintLiters, roomAreas, tileCount, wallpaperRolls } from '@/lib/home/repair'

type Mode = 'wallpaper' | 'paint' | 'tile'

const MODES: { id: Mode; label: string }[] = [
  { id: 'wallpaper', label: 'Обои' },
  { id: 'paint', label: 'Краска' },
  { id: 'tile', label: 'Плитка' },
]

const SELECT = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm'

export default function Repair() {
  const [mode, setMode] = useState<Mode>('wallpaper')
  const [length, setLength] = useState('4')
  const [width, setWidth] = useState('3')
  const [height, setHeight] = useState('2.7')
  const [openings, setOpenings] = useState('2')

  const [rollWidth, setRollWidth] = useState('0.53')
  const [rollLength, setRollLength] = useState('10')
  const [repeat, setRepeat] = useState('0')

  const [coverage, setCoverage] = useState('10')
  const [coats, setCoats] = useState('2')

  const [tileWidth, setTileWidth] = useState('30')
  const [tileHeight, setTileHeight] = useState('30')
  const [reserve, setReserve] = useState('10')

  const room = {
    lengthM: parseNumber(length),
    widthM: parseNumber(width),
    heightM: parseNumber(height),
    openingsM2: parseNumber(openings),
  }
  const areas = roomAreas(room)

  const paper = wallpaperRolls(room, {
    rollWidthM: parseNumber(rollWidth),
    rollLengthM: parseNumber(rollLength),
    repeatM: parseNumber(repeat),
  })
  const liters = paintLiters(areas.wallM2, parseNumber(coverage), parseNumber(coats))
  const tiles = tileCount(areas.floorM2, parseNumber(tileWidth), parseNumber(tileHeight), parseNumber(reserve))

  return (
    <div className="max-w-3xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        <NumberField label="Длина, м" value={length} onChange={setLength} step="0.1" />
        <NumberField label="Ширина, м" value={width} onChange={setWidth} step="0.1" />
        <NumberField label="Высота, м" value={height} onChange={setHeight} step="0.1" />
        <NumberField label="Двери и окна, м²" value={openings} onChange={setOpenings} step="0.1" />
      </div>

      <div className="grid grid-cols-2 gap-3 rounded border border-neutral-300 p-3 sm:grid-cols-4">
        <div>
          <p className="text-xs text-neutral-500">Периметр</p>
          <p className="text-sm font-semibold">{formatNumber(areas.perimeterM, 2)} м</p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Стены</p>
          <p className="text-sm font-semibold">{formatNumber(areas.wallM2, 2)} м²</p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Потолок</p>
          <p className="text-sm font-semibold">{formatNumber(areas.ceilingM2, 2)} м²</p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Пол</p>
          <p className="text-sm font-semibold">{formatNumber(areas.floorM2, 2)} м²</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Что считаем">
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={mode === item.id}
            onClick={() => setMode(item.id)}
            className={
              mode === item.id
                ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white'
                : 'rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100'
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {mode === 'wallpaper' ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <NumberField label="Ширина рулона, м" value={rollWidth} onChange={setRollWidth} step="0.01" />
            <NumberField label="Длина рулона, м" value={rollLength} onChange={setRollLength} step="0.1" />
            <NumberField label="Раппорт, м" value={repeat} onChange={setRepeat} step="0.01" />
          </div>
          <label className="block max-w-xs text-sm">
            <span className="text-neutral-600">Готовый размер рулона</span>
            <select
              value=""
              onChange={(event) => {
                const [nextWidth, nextLength] = event.target.value.split('x')
                if (!nextWidth || !nextLength) return
                setRollWidth(nextWidth)
                setRollLength(nextLength)
              }}
              className={SELECT}
            >
              <option value="">Выбрать пресет</option>
              <option value="0.53x10">0,53 × 10 м</option>
              <option value="0.53x15">0,53 × 15 м</option>
              <option value="1.06x10">1,06 × 10 м</option>
              <option value="1.06x25">1,06 × 25 м</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3 rounded border border-neutral-300 p-3 sm:grid-cols-3">
            <div>
              <p className="text-xs text-neutral-500">Полос нужно</p>
              <p className="text-sm font-semibold">{formatNumber(paper.strips, 0)}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">Полос из рулона</p>
              <p className="text-sm font-semibold">{formatNumber(paper.stripsPerRoll, 0)}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">Рулонов</p>
              <p className="text-sm font-semibold">{formatNumber(paper.rolls, 0)}</p>
            </div>
          </div>
          <p className="text-xs text-neutral-500">
            Полосы считаются по периметру без вычета дверей и окон — берите с запасом.
          </p>
        </div>
      ) : null}

      {mode === 'paint' ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField
              label="Расход краски, м² на литр"
              value={coverage}
              onChange={setCoverage}
              step="0.1"
            />
            <NumberField label="Слоёв" value={coats} onChange={setCoats} step="1" min={1} />
          </div>
          <div className="rounded border border-neutral-300 p-3">
            <p className="text-xs text-neutral-500">Краска на стены</p>
            <p className="text-lg font-semibold">{formatNumber(liters, 2)} л</p>
          </div>
          <p className="text-xs text-neutral-500">
            Площадь стен уже без дверей и окон. Расход зависит от краски и поверхности — округляйте
            вверх до объёма банки.
          </p>
        </div>
      ) : null}

      {mode === 'tile' ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <NumberField label="Ширина плитки, см" value={tileWidth} onChange={setTileWidth} step="1" />
            <NumberField label="Высота плитки, см" value={tileHeight} onChange={setTileHeight} step="1" />
            <NumberField label="Запас, %" value={reserve} onChange={setReserve} step="1" min={0} />
          </div>
          <div className="rounded border border-neutral-300 p-3">
            <p className="text-xs text-neutral-500">Плитка на пол</p>
            <p className="text-lg font-semibold">{formatNumber(tiles, 0)} шт.</p>
          </div>
          <p className="text-xs text-neutral-500">
            Считается по площади пола с запасом на подрезку. Для стен используйте площадь стен.
          </p>
        </div>
      ) : null}
    </div>
  )
}
