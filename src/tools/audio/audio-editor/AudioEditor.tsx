import { formatClock, formatFileSize, formatNumber } from '@/lib/format'
import ExportPanel from './ExportPanel'
import RangeField from './RangeField'
import Waveform from './Waveform'
import useAudioEditor from './useAudioEditor'

const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'
const PRIMARY =
  'rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50'

export default function AudioEditor() {
  const {
    fileName,
    loading,
    error,
    notice,
    meta,
    channels,
    selection,
    zoom,
    scroll,
    playing,
    playhead,
    fadeIn,
    fadeOut,
    gainDb,
    silenceDb,
    silenceMinMs,
    speed,
    duration,
    exportSize,
    baseName,
    scrollLimit,
    setSelection,
    setFadeIn,
    setFadeOut,
    setGainDb,
    setSilenceDb,
    setSilenceMinMs,
    setSpeed,
    togglePlay,
    seek,
    changeZoom,
    changeScroll,
    handleFile,
    handleTrim,
    handleFade,
    handleGain,
    handleNormalize,
    handleSilence,
    handleSpeed,
    resetAll,
    exportWav,
  } = useAudioEditor()

  const scrollStep = Math.max(0.01, duration / 500)

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className={`${BUTTON} cursor-pointer`}>
          {meta ? 'Загрузить другой файл' : 'Загрузить аудио'}
          <input
            type="file"
            accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
            className="sr-only"
            onChange={(event) => {
              const next = event.target.files?.[0]
              event.target.value = ''
              void handleFile(next)
            }}
          />
        </label>
        {meta ? (
          <button type="button" className={BUTTON} onClick={resetAll}>
            Сбросить все правки
          </button>
        ) : null}
      </div>

      <p className="text-xs text-neutral-500">
        MP3, WAV, OGG. До 10 минут и 150 МБ. Файл обрабатывается в браузере и никуда не
        отправляется.
      </p>

      {loading ? <p className="text-sm text-neutral-600">Декодирую файл…</p> : null}
      {error ? (
        <p className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">{error}</p>
      ) : null}
      {notice ? (
        <p className="rounded border border-neutral-200 bg-neutral-50 p-2 text-sm">{notice}</p>
      ) : null}

      {meta && channels ? (
        <>
          <div className="rounded border border-neutral-200 p-3 text-sm">
            <div className="font-medium break-all">{fileName}</div>
            <div className="mt-1 text-neutral-600">
              {formatClock(duration)} ·{' '}
              {meta.channels === 1
                ? 'моно'
                : meta.channels === 2
                  ? 'стерео'
                  : `${meta.channels} канала`}{' '}
              · {formatNumber(meta.sampleRate, 0)} Гц · WAV {formatFileSize(exportSize)}
            </div>
          </div>

          <Waveform
            channels={channels}
            duration={duration}
            zoom={zoom}
            scroll={scroll}
            selection={selection}
            playhead={playhead}
            onSeek={seek}
            onSelect={setSelection}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={PRIMARY} onClick={togglePlay}>
              {playing ? 'Пауза' : 'Играть'}
            </button>
            <span className="text-sm tabular-nums">
              {formatClock(playhead)} / {formatClock(duration)}
            </span>
            <button type="button" className={BUTTON} onClick={() => seek(playhead - 5)}>
              −5 с
            </button>
            <button type="button" className={BUTTON} onClick={() => seek(playhead + 5)}>
              +5 с
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <RangeField
              label="Масштаб"
              display={`${formatNumber(zoom, 0)}×`}
              min={1}
              max={16}
              step={1}
              value={zoom}
              onChange={changeZoom}
            />
            <RangeField
              label="Прокрутка"
              display={formatClock(scroll)}
              min={0}
              max={Math.max(scrollLimit, 0.001)}
              step={scrollStep}
              value={Math.min(scroll, scrollLimit)}
              onChange={changeScroll}
              disabled={scrollLimit <= 0}
            />
          </div>

          {selection ? (
            <div className="flex flex-wrap items-center gap-2 rounded border border-blue-200 bg-blue-50 p-2 text-sm">
              <span>
                Выделено {formatClock(selection.start)} – {formatClock(selection.end)} (
                {formatClock(selection.end - selection.start)})
              </span>
              <button type="button" className={PRIMARY} onClick={handleTrim}>
                Обрезать
              </button>
              <button type="button" className={BUTTON} onClick={() => setSelection(null)}>
                Снять
              </button>
            </div>
          ) : (
            <p className="text-sm text-neutral-500">
              Протяните по волне, чтобы выделить участок. Клик — переход к месту.
            </p>
          )}

          <section className="space-y-2 rounded border border-neutral-200 p-3">
            <h2 className="text-sm font-semibold">Фейды</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <RangeField
                label="Вход"
                display={`${formatNumber(fadeIn, 1)} с`}
                min={0}
                max={5}
                step={0.1}
                value={fadeIn}
                onChange={setFadeIn}
              />
              <RangeField
                label="Выход"
                display={`${formatNumber(fadeOut, 1)} с`}
                min={0}
                max={5}
                step={0.1}
                value={fadeOut}
                onChange={setFadeOut}
              />
            </div>
            <button type="button" className={BUTTON} onClick={handleFade}>
              Применить фейды
            </button>
          </section>

          <section className="space-y-2 rounded border border-neutral-200 p-3">
            <h2 className="text-sm font-semibold">Громкость</h2>
            <RangeField
              label="Gain"
              display={`${formatNumber(gainDb, 1)} дБ`}
              min={-24}
              max={24}
              step={1}
              value={gainDb}
              onChange={setGainDb}
            />
            <div className="flex flex-wrap gap-2">
              <button type="button" className={BUTTON} onClick={handleGain}>
                Применить gain
              </button>
              <button type="button" className={BUTTON} onClick={handleNormalize}>
                Нормализовать до −1 dBFS
              </button>
            </div>
          </section>

          <section className="space-y-2 rounded border border-neutral-200 p-3">
            <h2 className="text-sm font-semibold">Вырезать тишину</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <RangeField
                label="Порог"
                display={`${formatNumber(silenceDb, 0)} дБ`}
                min={-60}
                max={-20}
                step={1}
                value={silenceDb}
                onChange={setSilenceDb}
              />
              <RangeField
                label="Минимум"
                display={`${formatNumber(silenceMinMs, 0)} мс`}
                min={100}
                max={2000}
                step={50}
                value={silenceMinMs}
                onChange={setSilenceMinMs}
              />
            </div>
            <p className="text-xs text-neutral-500">Паузы короче минимума остаются.</p>
            <button type="button" className={BUTTON} onClick={handleSilence}>
              Вырезать тишину
            </button>
          </section>

          <section className="space-y-2 rounded border border-neutral-200 p-3">
            <h2 className="text-sm font-semibold">Скорость</h2>
            <RangeField
              label="Множитель"
              display={`${formatNumber(speed, 2)}×`}
              min={0.5}
              max={2}
              step={0.05}
              value={speed}
              onChange={setSpeed}
            />
            <p className="text-xs text-neutral-500">
              Меняется и тон: сохранение высоты голоса не поддерживается.
            </p>
            <button type="button" className={BUTTON} onClick={handleSpeed}>
              Применить скорость
            </button>
          </section>

          <ExportPanel
            key={fileName}
            defaultName={baseName}
            sizeBytes={exportSize}
            onExport={exportWav}
          />
        </>
      ) : (
        <p className="text-sm text-neutral-500">Загрузите файл, чтобы увидеть волну.</p>
      )}
    </div>
  )
}
