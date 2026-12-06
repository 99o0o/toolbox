import { formatFileSize } from '@/lib/format'
import CropOverlay from './CropOverlay'
import ExportPanel from './ExportPanel'
import ExifPanel from './ExifPanel'
import usePhotoEditor from './usePhotoEditor'

const ASPECTS: Array<{ label: string; value: number | null; circle?: boolean }> = [
  { label: 'Свободно', value: null },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '3:2', value: 3 / 2 },
  { label: '16:9', value: 16 / 9 },
  { label: '9:16', value: 9 / 16 },
  { label: 'Круг', value: 1, circle: true },
]

export default function PhotoEditor() {
  const {
    fileName,
    file,
    loading,
    error,
    loaded,
    fullSize,
    transform,
    crop,
    aspect,
    imageAspect,
    circle,
    format,
    quality,
    keepRatio,
    estimatedSize,
    estimating,
    exif,
    outputW,
    outputH,
    previewRef,
    setFormat,
    setQuality,
    handleFile,
    exportImage,
    stripExif,
    applyTransform,
    rotate,
    applyAspect,
    handleCrop,
    handleWidth,
    handleHeight,
    handleKeepRatio,
    handleScale,
    resetSize,
    resetAll,
  } = usePhotoEditor()

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="cursor-pointer rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100">
          Загрузить фото
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const next = event.target.files?.[0]
              event.target.value = ''
              void handleFile(next)
            }}
          />
        </label>
        {loaded ? (
          <button
            type="button"
            onClick={resetAll}
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
          >
            Сбросить настройки
          </button>
        ) : null}
        <span className="text-xs text-neutral-500">
          {loading
            ? 'Открываю фото…'
            : fileName
              ? `${fileName} · ${fullSize.width}×${fullSize.height} · ${formatFileSize(file?.size ?? 0)}`
              : 'PNG, JPG или WEBP. Файл не уходит в сеть.'}
        </span>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {loaded ? (
        <>
          <div className="relative w-full overflow-hidden rounded border border-neutral-300 bg-neutral-100">
            <canvas ref={previewRef} className="block h-auto w-full" />
            <CropOverlay
              crop={crop}
              aspect={aspect}
              imageAspect={imageAspect}
              circle={circle}
              onChange={handleCrop}
            />
          </div>
          <p className="text-xs text-neutral-500">
            Проведите по фото, чтобы выбрать кадр. Затемнение снаружи — обрезка. Круг сохраняется
            в PNG с прозрачными углами.
          </p>

          <div className="flex flex-wrap gap-2">
            {ASPECTS.map((item) => {
              const active = item.circle ? circle : !circle && aspect === item.value
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => applyAspect(item.value, Boolean(item.circle))}
                  className={`rounded border px-2 py-0.5 text-xs ${
                    active
                      ? 'border-neutral-800 bg-neutral-200'
                      : 'border-neutral-300 hover:bg-neutral-100'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => rotate(-1)}
              className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100"
            >
              ↺ 90°
            </button>
            <button
              type="button"
              onClick={() => rotate(1)}
              className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100"
            >
              ↻ 90°
            </button>
            <button
              type="button"
              onClick={() => applyTransform({ flipH: !transform.flipH })}
              className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100"
            >
              Зеркало ↔
            </button>
            <button
              type="button"
              onClick={() => applyTransform({ flipV: !transform.flipV })}
              className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100"
            >
              Зеркало ↕
            </button>
            <button
              type="button"
              onClick={() => applyTransform({ angle: 0 })}
              className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100"
            >
              Выровнять 0°
            </button>
          </div>

          <label className="block text-sm">
            Выравнивание: <span className="font-semibold">{transform.angle}°</span>
            <input
              type="range"
              min={-45}
              max={45}
              value={transform.angle}
              onChange={(event) => applyTransform({ angle: Number(event.target.value) })}
              className="mt-1 block w-full accent-neutral-800"
            />
          </label>

          <ExportPanel
            format={format}
            onFormat={setFormat}
            quality={quality}
            onQuality={setQuality}
            width={outputW}
            height={outputH}
            onWidth={handleWidth}
            onHeight={handleHeight}
            keepRatio={keepRatio}
            onKeepRatio={handleKeepRatio}
            onResetSize={resetSize}
            onScale={handleScale}
            circle={circle}
            estimatedSize={estimatedSize}
            estimating={estimating}
            onExport={exportImage}
          />

          <ExifPanel
            exif={exif}
            canStripExif={file?.type === 'image/jpeg' && exif !== null && exif.orientation === 1}
            onStripExif={stripExif}
          />
        </>
      ) : (
        <p className="text-sm text-neutral-500">
          Загрузите фото — можно кадрировать, повернуть, изменить размер и сжать. Превью считается
          на уменьшенной копии, полное разрешение используется только при скачивании.
        </p>
      )}
    </div>
  )
}
