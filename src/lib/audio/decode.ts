import { formatFileSize } from '@/lib/format'

export const MAX_DURATION_SEC = 10 * 60
export const MAX_FILE_BYTES = 150 * 1024 * 1024
export const MAX_DECODED_BYTES = 256 * 1024 * 1024

const EXTENSIONS = ['mp3', 'wav', 'ogg', 'oga', 'm4a', 'aac', 'flac', 'webm']

type FileLike = { name: string; type: string; size: number }

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : ''
}

export function validateAudioFile(file: FileLike): string | null {
  const typeOk = file.type.startsWith('audio/') || file.type === 'application/ogg'
  const extOk = EXTENSIONS.includes(extensionOf(file.name))
  if (!typeOk && !extOk) return 'Нужен аудиофайл: MP3, WAV или OGG.'
  if (file.size <= 0) return 'Файл пустой.'
  if (file.size > MAX_FILE_BYTES) {
    return `Файл больше ${formatFileSize(MAX_FILE_BYTES)}. Возьмите запись короче.`
  }
  return null
}

export function checkDuration(duration: number): string | null {
  if (!Number.isFinite(duration) || duration <= 0) return 'Запись пустая или повреждена.'
  if (duration > MAX_DURATION_SEC) {
    return `Слишком длинная запись: максимум ${MAX_DURATION_SEC / 60} минут.`
  }
  return null
}

export function checkBuffer(info: {
  duration: number
  numberOfChannels: number
  sampleRate: number
  length: number
}): string | null {
  const durationProblem = checkDuration(info.duration)
  if (durationProblem) return durationProblem
  const bytes = info.length * info.numberOfChannels * 4
  if (bytes > MAX_DECODED_BYTES) {
    return 'Запись слишком большая для обработки в браузере. Возьмите файл короче.'
  }
  return null
}

export async function decodeAudioFile(file: File, context: BaseAudioContext): Promise<AudioBuffer> {
  const problem = validateAudioFile(file)
  if (problem) throw new Error(problem)

  let buffer: AudioBuffer
  try {
    const data = await file.arrayBuffer()
    buffer = await context.decodeAudioData(data)
  } catch {
    throw new Error('Не удалось декодировать файл. Проверьте, что это MP3, WAV или OGG.')
  }

  const bufferProblem = checkBuffer(buffer)
  if (bufferProblem) throw new Error(bufferProblem)
  return buffer
}
