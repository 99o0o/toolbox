import CopyButton from '@/components/CopyButton'
import useScanner from './useScanner'

export default function QrScanner() {
  const { result, error, busy, cameraOn, videoRef, decodeFile, startCamera, stopCamera } =
    useScanner()

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="cursor-pointer rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100">
          Загрузить фото с QR
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) void decodeFile(file)
            }}
          />
        </label>
        <button
          type="button"
          onClick={() => (cameraOn ? stopCamera() : void startCamera())}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
        >
          {cameraOn ? 'Остановить камеру' : 'Включить камеру'}
        </button>
        {busy ? <span className="text-sm text-neutral-600">Читаем изображение…</span> : null}
      </div>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={
          cameraOn
            ? 'w-full max-w-md rounded border border-neutral-300 bg-black'
            : 'hidden'
        }
      />

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="rounded border border-neutral-300 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-neutral-600">Результат</span>
          {result ? <CopyButton text={result} /> : null}
        </div>
        <p className="mt-1 text-sm break-all whitespace-pre-wrap">{result || '—'}</p>
      </div>

      <p className="text-xs text-neutral-500">
        Фото обрабатывается в браузере. Для камеры нужен HTTPS или localhost и разрешение на
        доступ. Наведите камеру на код целиком.
      </p>
    </div>
  )
}
