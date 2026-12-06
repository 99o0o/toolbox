import { CAMERA_RESOLUTIONS } from '@/lib/devices/camera'
import useCamera from './useCamera'

const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'
const PRIMARY =
  'rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50'

export default function Camera() {
  const {
    running,
    starting,
    error,
    notice,
    mirror,
    resolutionId,
    videoRef,
    start,
    stop,
    changeResolution,
    toggleMirror,
    snapshot,
  } = useCamera()

  return (
    <div className="max-w-xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Разрешение
          <select
            value={resolutionId}
            onChange={(event) => changeResolution(event.target.value)}
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          >
            {CAMERA_RESOLUTIONS.map((resolution) => (
              <option key={resolution.id} value={resolution.id}>
                {resolution.label}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-6 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={mirror} onChange={toggleMirror} />
          Зеркальное превью
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {running ? (
          <button type="button" className={BUTTON} onClick={stop}>
            Остановить камеру
          </button>
        ) : (
          <button
            type="button"
            className={PRIMARY}
            disabled={starting}
            onClick={() => void start(resolutionId)}
          >
            {starting ? 'Запрашиваю доступ…' : 'Включить камеру'}
          </button>
        )}
        <button
          type="button"
          className={BUTTON}
          disabled={!running}
          onClick={snapshot}
        >
          Снимок PNG
        </button>
      </div>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={
          running
            ? 'w-full max-w-md rounded border border-neutral-300 bg-black'
            : 'hidden'
        }
        style={mirror ? { transform: 'scaleX(-1)' } : undefined}
      >
        Ваш браузер не поддерживает видео.
      </video>

      {error ? (
        <p role="alert" className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="rounded border border-neutral-200 bg-neutral-50 p-2 text-sm">{notice}</p>
      ) : null}

      <p className="text-xs text-neutral-500">
        Камера запрашивается только по кнопке и выключается при уходе с экрана.
        Для доступа нужен HTTPS или localhost. Снимок сохраняется в PNG без отправки в сеть.
      </p>
    </div>
  )
}
