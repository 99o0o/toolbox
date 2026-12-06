import { useEffect } from 'react'
import { MAX_OCTAVE, MIN_OCTAVE, noteForKeyCode } from '@/lib/audio/notes'
import { formatPercent } from '@/lib/format'
import usePiano, { PIANO_MODES } from './usePiano'

const BLACK_WIDTH = 100 / 7
const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'

export default function MiniPiano() {
  const {
    octave,
    setOctave,
    volume,
    setVolume,
    mode,
    setMode,
    activeNotes,
    stopAll,
    keys,
    press,
    release,
  } = usePiano()
  const whiteKeys = keys.filter((key) => !key.black)
  const blackKeys = keys.filter((key) => key.black)
  const activeLabels = keys
    .filter((key) => activeNotes.includes(key.name))
    .map((key) => key.label)
  const modeHint = PIANO_MODES.find((item) => item.id === mode)?.hint ?? ''

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }

      const note = noteForKeyCode(event.code)
      if (!note) return
      const key = keys.find((item) => item.name === note)
      if (!key) return
      event.preventDefault()
      press(key)
    }

    const onKeyUp = (event: KeyboardEvent) => {
      const note = noteForKeyCode(event.code)
      if (!note) return
      const key = keys.find((item) => item.name === note)
      if (key) release(key)
    }

    const onBlur = () => stopAll()

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [keys, press, release, stopAll])

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          Октава
          <select
            value={octave}
            onChange={(event) => setOctave(Number(event.target.value))}
            className="rounded border border-neutral-300 px-2 py-1"
          >
            {Array.from({ length: MAX_OCTAVE - MIN_OCTAVE + 1 }, (_, index) => MIN_OCTAVE + index).map(
              (value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ),
            )}
          </select>
        </label>
        <label className="flex min-w-0 flex-1 items-center gap-2 text-sm">
          <span className="whitespace-nowrap">Громкость {formatPercent(volume, 0)}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            className="min-w-0 flex-1"
          />
        </label>
      </div>

      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Режим звука">
          {PIANO_MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={mode === item.id}
              onClick={() => setMode(item.id)}
              className={`rounded border px-2 py-2 text-xs transition-colors sm:text-sm ${
                mode === item.id
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-300 hover:bg-neutral-100'
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-neutral-500">{modeHint}</p>
          <button
            type="button"
            className={BUTTON}
            onClick={stopAll}
            disabled={activeNotes.length === 0}
          >
            Стоп всё
          </button>
        </div>
      </div>

      <div className="relative h-44 select-none overflow-hidden rounded border border-neutral-300 sm:h-56">
        <div className="flex h-full">
          {whiteKeys.map((key) => (
            <button
              key={key.name}
              type="button"
              onClick={(event) => {
                if (event.detail === 0) {
                  press(key)
                  if (mode === 'hold') window.setTimeout(() => release(key), 250)
                }
              }}
              onPointerDown={() => press(key)}
              onPointerUp={() => release(key)}
              onPointerLeave={() => release(key)}
              onPointerCancel={() => release(key)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  if (!event.repeat) press(key)
                }
              }}
              onKeyUp={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  release(key)
                }
              }}
              aria-pressed={activeNotes.includes(key.name)}
              className={`flex flex-1 items-end justify-center border-r border-neutral-300 pb-2 text-xs transition-colors last:border-r-0 ${
                activeNotes.includes(key.name)
                  ? 'bg-blue-200 text-blue-900'
                  : 'bg-white text-neutral-600 hover:bg-neutral-100'
              }`}
              aria-label={`${key.label}, октава ${octave}`}
            >
              {key.label}
            </button>
          ))}
        </div>
        {blackKeys.map((key) => {
          const whiteBefore = keys.filter(
            (item) => !item.black && item.midi < key.midi,
          ).length
          return (
            <button
              key={key.name}
              type="button"
              onClick={(event) => {
                if (event.detail === 0) {
                  press(key)
                  if (mode === 'hold') window.setTimeout(() => release(key), 250)
                }
              }}
              onPointerDown={() => press(key)}
              onPointerUp={() => release(key)}
              onPointerLeave={() => release(key)}
              onPointerCancel={() => release(key)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  if (!event.repeat) press(key)
                }
              }}
              onKeyUp={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  release(key)
                }
              }}
              aria-pressed={activeNotes.includes(key.name)}
              style={{
                left: `calc(${whiteBefore * BLACK_WIDTH}% - ${BLACK_WIDTH * 0.35}%)`,
                width: `${BLACK_WIDTH * 0.7}%`,
              }}
              className={`absolute top-0 h-1/2 rounded-b border text-[10px] text-white transition-colors ${
                activeNotes.includes(key.name)
                  ? 'border-blue-700 bg-blue-500'
                  : 'border-neutral-900 bg-neutral-900 hover:bg-neutral-700'
              }`}
              aria-label={`${key.label}, октава ${octave}`}
            >
              {key.name}
            </button>
          )
        })}
      </div>

      <p className="text-sm text-neutral-600">
        {activeLabels.length > 0
          ? `Сейчас: ${activeLabels.join(' + ')}`
          : 'Нажмите клавишу или аккорд — подсветятся все ноты.'}
      </p>
      <p className="text-xs text-neutral-500">
        Клавиатура: <span className="font-mono">Q W E R T Y U I O P [ ]</span> — ноты по
        порядку от «До» выбранной октавы. Работает и на русской раскладке.
      </p>
      <p className="text-xs text-neutral-500">
        Звук синтезируется через Web Audio, без сэмплов и загрузок. Наушники не обязательны.
      </p>
    </div>
  )
}
