import { useEffect, useRef, useState } from 'react'
import NumberField from '@/components/NumberField'
import { formatNumber, formatPercent, parseNumber } from '@/lib/format'
import { lifeWeeks, WEEKS_PER_YEAR } from '@/lib/time/lifeWeeks'

const CELL = 6
const GAP = 1

export default function LifeWeeks() {
  const [birth, setBirth] = useState('1990-01-01')
  const [expectancy, setExpectancy] = useState('80')
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const result = lifeWeeks(birth, parseNumber(expectancy))
  const years = Math.round(parseNumber(expectancy))
  const valid = Number.isFinite(result.totalWeeks) && years > 0

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !valid) return
    const rows = Math.ceil(result.totalWeeks / WEEKS_PER_YEAR)
    const width = WEEKS_PER_YEAR * CELL
    const height = rows * CELL
    const ratio = window.devicePixelRatio || 1
    canvas.width = width * ratio
    canvas.height = height * ratio
    canvas.style.aspectRatio = `${width} / ${height}`
    const context = canvas.getContext('2d')
    if (!context) return
    context.scale(ratio, ratio)
    context.clearRect(0, 0, width, height)
    for (let week = 0; week < result.totalWeeks; week += 1) {
      const column = week % WEEKS_PER_YEAR
      const row = Math.floor(week / WEEKS_PER_YEAR)
      context.fillStyle =
        week < result.livedWeeks ? '#171717' : week === result.livedWeeks ? '#f59e0b' : '#e5e5e5'
      context.fillRect(column * CELL, row * CELL, CELL - GAP, CELL - GAP)
    }
  }, [valid, result.totalWeeks, result.livedWeeks])

  return (
    <div className="max-w-3xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-neutral-600">Дата рождения</span>
          <input
            type="date"
            value={birth}
            onChange={(event) => setBirth(event.target.value)}
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <NumberField
          label="Ожидаемая продолжительность, лет"
          value={expectancy}
          onChange={setExpectancy}
          min={1}
          max={120}
          step="1"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 rounded border border-neutral-300 p-3 sm:grid-cols-4">
        <div>
          <p className="text-xs text-neutral-500">Прожито</p>
          <p className="text-sm font-semibold">
            {valid ? `${formatNumber(result.livedWeeks, 0)} нед.` : '—'}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Впереди</p>
          <p className="text-sm font-semibold">
            {valid ? `${formatNumber(result.remainingWeeks, 0)} нед.` : '—'}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Всего</p>
          <p className="text-sm font-semibold">
            {valid ? `${formatNumber(result.totalWeeks, 0)} нед.` : '—'}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Прожито</p>
          <p className="text-sm font-semibold">
            {valid ? formatPercent(result.percent / 100, 1) : '—'}
          </p>
        </div>
      </div>

      {valid ? (
        <>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`Сетка жизни: прожито ${result.livedWeeks} недель из ${result.totalWeeks}`}
            className="block w-full max-w-[360px] rounded border border-neutral-300"
          />
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-600">
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-sm bg-neutral-900" /> прожито
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-sm bg-amber-500" /> сейчас
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-sm bg-neutral-200" /> впереди
            </span>
          </div>
        </>
      ) : (
        <p className="text-sm text-neutral-500">Укажите дату рождения и продолжительность.</p>
      )}

      <p className="text-xs text-neutral-500">
        Одна клетка — неделя, строка — год. Сетка приблизительная: в году 52 недели.
      </p>
    </div>
  )
}
