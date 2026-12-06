import { formatFileSize } from '@/lib/format'
import { MAX_FILE_BYTES } from './decode'

export type Mp3Picture = {
  data: Uint8Array<ArrayBuffer>
  mime: string
}

export type Mp3Tags = {
  title: string
  artist: string
  album: string
  year: string
  genre: string
  picture: Mp3Picture | null
}

export const EMPTY_TAGS: Mp3Tags = {
  title: '',
  artist: '',
  album: '',
  year: '',
  genre: '',
  picture: null,
}

type RawPicture = {
  data?: unknown
  format?: unknown
}

type RawTags = {
  title?: unknown
  artist?: unknown
  album?: unknown
  year?: unknown
  genre?: unknown
  picture?: RawPicture
}

const MP3_TYPES = ['audio/mpeg', 'audio/mp3', 'audio/x-mpeg']
const MP3_EXTENSIONS = ['mp3', 'mpga', 'mpeg']

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : ''
}

export function validateMp3(file: { name: string; type: string; size: number }): string | null {
  const typeOk = MP3_TYPES.includes(file.type)
  const extOk = MP3_EXTENSIONS.includes(extensionOf(file.name))
  if (!typeOk && !extOk) return 'Нужен MP3-файл: теги и обложка есть только у него.'
  if (file.size <= 0) return 'Файл пустой.'
  if (file.size > MAX_FILE_BYTES) {
    return `Файл больше ${formatFileSize(MAX_FILE_BYTES)}. Возьмите MP3 поменьше.`
  }
  return null
}

export function validateYear(value: string): string | null {
  const year = value.trim()
  if (!year) return null
  return /^\d{4}$/.test(year) ? null : 'Год — четыре цифры, например 2024.'
}

function text(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (Array.isArray(value)) return value.map(text).filter(Boolean).join(', ')
  return ''
}

export function toBytes(value: unknown): Uint8Array<ArrayBuffer> | null {
  if (value instanceof Uint8Array) return value.slice() as Uint8Array<ArrayBuffer>
  if (value instanceof ArrayBuffer) return new Uint8Array(value.slice(0))
  if (Array.isArray(value)) {
    if (value.length === 0) return null
    if (!value.every((item) => typeof item === 'number')) return null
    return Uint8Array.from(value as number[])
  }
  return null
}

export function mapPicture(raw: RawPicture | null | undefined): Mp3Picture | null {
  if (!raw) return null
  const data = toBytes(raw.data)
  if (!data || data.length === 0) return null
  const mime =
    typeof raw.format === 'string' && raw.format.startsWith('image/')
      ? raw.format
      : 'image/jpeg'
  return { data, mime }
}

export function mapTags(raw: RawTags | null | undefined): Mp3Tags {
  if (!raw) return { ...EMPTY_TAGS }
  return {
    title: text(raw.title),
    artist: text(raw.artist),
    album: text(raw.album),
    year: text(raw.year),
    genre: text(raw.genre),
    picture: mapPicture(raw.picture),
  }
}

export async function readTags(file: File): Promise<Mp3Tags> {
  const problem = validateMp3(file)
  if (problem) throw new Error(problem)

  const module = await import('jsmediatags/dist/jsmediatags.min.js')
  const api = module.default ?? module

  return new Promise((resolve, reject) => {
    api.read(file, {
      onSuccess: (result) => resolve(mapTags(result?.tags)),
      onError: (error) =>
        reject(
          new Error(
            error?.info
              ? `Не удалось прочитать теги: ${error.info}`
              : 'Не удалось прочитать теги MP3.',
          ),
        ),
    })
  })
}

export async function writeTags(
  file: File,
  tags: Mp3Tags,
  cover: Mp3Picture | null,
): Promise<Blob> {
  const problem = validateMp3(file)
  if (problem) throw new Error(problem)

  const yearProblem = validateYear(tags.year)
  if (yearProblem) throw new Error(yearProblem)
  if (cover && !cover.mime.startsWith('image/')) {
    throw new Error('Обложка должна быть картинкой.')
  }

  const { ID3Writer } = await import('browser-id3-writer')
  let writer: InstanceType<typeof ID3Writer>
  try {
    writer = new ID3Writer(await file.arrayBuffer())
  } catch {
    throw new Error('Не удалось прочитать MP3. Проверьте, что файл не повреждён.')
  }

  const title = tags.title.trim()
  const artist = tags.artist.trim()
  const album = tags.album.trim()
  const genre = tags.genre.trim()
  const year = tags.year.trim()

  if (title) writer.setFrame('TIT2', title)
  if (artist) writer.setFrame('TPE1', [artist])
  if (album) writer.setFrame('TALB', album)
  if (genre) writer.setFrame('TCON', [genre])
  if (year) writer.setFrame('TYER', Number(year))
  if (cover && cover.data.length > 0) {
    writer.setFrame('APIC', {
      type: 3,
      data: cover.data.slice().buffer as ArrayBuffer,
      description: 'cover',
    })
  }

  writer.addTag()
  return writer.getBlob()
}
