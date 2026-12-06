export type ExifEntry = { tag: number; label: string; value: string }
export type ExifData = { orientation: number; entries: ExifEntry[] }

const TAG_LABELS: Record<number, string> = {
  0x010f: 'Камера',
  0x0110: 'Модель',
  0x0112: 'Ориентация',
  0x0131: 'Программа',
  0x0132: 'Дата съёмки',
  0x829a: 'Выдержка',
  0x829d: 'Диафрагма',
  0x8827: 'ISO',
  0x920a: 'Фокусное расстояние',
  0xa002: 'Ширина, px',
  0xa003: 'Высота, px',
}

const TAG_ORDER = [0x010f, 0x0110, 0x0132, 0x0112, 0x829a, 0x829d, 0x8827, 0x920a, 0xa002, 0xa003, 0x0131]

const ORIENTATION: Record<number, string> = {
  1: 'обычная',
  2: 'зеркало по горизонтали',
  3: 'поворот 180°',
  4: 'зеркало по вертикали',
  5: 'зеркало и поворот 90°',
  6: 'поворот 90° по часовой',
  7: 'зеркало и поворот 270°',
  8: 'поворот 270° по часовой',
}

const TYPE_SIZE: Record<number, number> = {
  1: 1,
  2: 1,
  3: 2,
  4: 4,
  5: 8,
  7: 1,
  9: 4,
  10: 8,
}

type IfdEntry = { type: number; count: number; valueOffset: number }

function ascii(bytes: Uint8Array): string {
  let text = ''
  for (const byte of bytes) {
    if (byte === 0) break
    text += String.fromCharCode(byte)
  }
  return text.trim()
}

function readNumbers(
  view: DataView,
  start: number,
  count: number,
  type: number,
  little: boolean,
): number[] {
  const values: number[] = []
  for (let index = 0; index < count; index += 1) {
    if (type === 1) values.push(view.getUint8(start + index))
    else if (type === 3) values.push(view.getUint16(start + index * 2, little))
    else if (type === 4) values.push(view.getUint32(start + index * 4, little))
    else if (type === 9) values.push(view.getInt32(start + index * 4, little))
    else if (type === 5 || type === 10) {
      const offset = start + index * 8
      values.push(
        type === 5 ? view.getUint32(offset, little) : view.getInt32(offset, little),
        type === 5 ? view.getUint32(offset + 4, little) : view.getInt32(offset + 4, little),
      )
    }
  }
  return values
}

function formatValue(tag: number, type: number, values: number[], text: string): string {
  if (type === 2) return text || '—'
  if (tag === 0x0112) return ORIENTATION[values[0]] ?? String(values[0])
  if (type === 5 || type === 10) {
    const numerator = values[0]
    const denominator = values[1]
    if (!denominator) return '—'
    const ratio = numerator / denominator
    if (tag === 0x829a) {
      return ratio < 1 ? `1/${Math.round(1 / ratio)} с` : `${ratio.toFixed(1)} с`
    }
    if (tag === 0x829d) return `f/${ratio.toFixed(1)}`
    if (tag === 0x920a) return `${ratio.toFixed(0)} мм`
    return ratio.toFixed(2)
  }
  return values.join(' ')
}

function readIfd(
  view: DataView,
  tiffStart: number,
  ifdOffset: number,
  little: boolean,
  map: Map<number, IfdEntry>,
): void {
  const start = tiffStart + ifdOffset
  if (start < 0 || start + 2 > view.byteLength) return
  const count = view.getUint16(start, little)
  if (count > 300) return

  for (let index = 0; index < count; index += 1) {
    const entryOffset = start + 2 + index * 12
    if (entryOffset + 12 > view.byteLength) break
    const tag = view.getUint16(entryOffset, little)
    const type = view.getUint16(entryOffset + 2, little)
    const entryCount = view.getUint32(entryOffset + 4, little)
    if (!map.has(tag)) {
      map.set(tag, { type, count: entryCount, valueOffset: entryOffset + 8 })
    }
  }
}

function parseTiff(view: DataView, tiffStart: number): ExifData | null {
  if (tiffStart + 8 > view.byteLength) return null
  const order = view.getUint16(tiffStart)
  const little = order === 0x4949
  if (!little && order !== 0x4d4d) return null
  if (view.getUint16(tiffStart + 2, little) !== 42) return null

  const map = new Map<number, IfdEntry>()
  readIfd(view, tiffStart, view.getUint32(tiffStart + 4, little), little, map)

  const exifPointer = map.get(0x8769)
  if (exifPointer) {
    readIfd(view, tiffStart, view.getUint32(exifPointer.valueOffset, little), little, map)
  }

  const orientation = map.get(0x0112)
  const orientationValue = orientation
    ? readNumbers(view, orientation.valueOffset, 1, orientation.type, little)[0] ?? 1
    : 1

  const entries: ExifEntry[] = []
  for (const tag of TAG_ORDER) {
    const entry = map.get(tag)
    if (!entry) continue
    const typeSize = TYPE_SIZE[entry.type]
    if (!typeSize || entry.count < 1) continue
    const size = typeSize * entry.count
    if (size > 1_000_000) continue
    const start = size <= 4 ? entry.valueOffset : tiffStart + view.getUint32(entry.valueOffset, little)
    if (start < 0 || start + size > view.byteLength) continue

    const values = readNumbers(view, start, entry.count, entry.type, little)
    const text = entry.type === 2 ? ascii(new Uint8Array(view.buffer, view.byteOffset + start, size)) : ''
    entries.push({
      tag,
      label: TAG_LABELS[tag] ?? `Тег ${tag}`,
      value: formatValue(tag, entry.type, values, text),
    })
  }

  if (entries.length === 0 && !orientation) return null
  return { orientation: orientationValue, entries }
}

export function parseJpegExif(buffer: ArrayBuffer): ExifData | null {
  const view = new DataView(buffer)
  if (view.byteLength < 4) return null
  if (view.getUint16(0) !== 0xffd8) return null

  let offset = 2
  while (offset + 4 <= view.byteLength) {
    if (view.getUint8(offset) !== 0xff) {
      offset += 1
      continue
    }
    const marker = view.getUint8(offset + 1)
    if (marker === 0xd8 || marker === 0xd9) {
      offset += 2
      continue
    }
    if (marker === 0xda) break
    const length = view.getUint16(offset + 2)
    if (length < 2) break
    if (marker === 0xe1) {
      const start = offset + 4
      if (start + 6 <= view.byteLength && view.getUint32(start) === 0x45786966) {
        return parseTiff(view, start + 6)
      }
    }
    offset += 2 + length
  }
  return null
}

export function stripJpegExif(buffer: ArrayBuffer): Uint8Array | null {
  const bytes = new Uint8Array(buffer)
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null

  const chunks: Uint8Array[] = [bytes.subarray(0, 2)]
  let offset = 2

  while (offset + 2 <= bytes.length) {
    if (bytes[offset] !== 0xff) break
    const marker = bytes[offset + 1]

    if (marker === 0xd9 || marker === 0xda) {
      chunks.push(bytes.subarray(offset))
      break
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0xd8) {
      chunks.push(bytes.subarray(offset, offset + 2))
      offset += 2
      continue
    }
    if (offset + 4 > bytes.length) break
    const length = (bytes[offset + 2] << 8) | bytes[offset + 3]
    if (length < 2 || offset + 2 + length > bytes.length) break

    const isExif =
      marker === 0xe1 &&
      length >= 8 &&
      bytes[offset + 4] === 0x45 &&
      bytes[offset + 5] === 0x78 &&
      bytes[offset + 6] === 0x69 &&
      bytes[offset + 7] === 0x66

    if (!isExif) chunks.push(bytes.subarray(offset, offset + 2 + length))
    offset += 2 + length
  }

  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0)
  const out = new Uint8Array(total)
  let position = 0
  for (const chunk of chunks) {
    out.set(chunk, position)
    position += chunk.length
  }
  return out
}
