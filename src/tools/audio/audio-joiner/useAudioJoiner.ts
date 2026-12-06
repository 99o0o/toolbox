import { useEffect, useRef, useState } from 'react'
import { concatAudio, totalDuration, type AudioSegment } from '@/lib/audio/concat'
import { decodeAudioFile, MAX_DURATION_SEC } from '@/lib/audio/decode'
import { channelLength, type Channels } from '@/lib/audio/edit'
import { encodeWav } from '@/lib/audio/wav'
import { downloadBlob } from '@/lib/download'
import { formatClock, formatFileSize } from '@/lib/format'

export type JoinerItem = AudioSegment & {
  id: string
  name: string
  size: number
}

export default function useAudioJoiner() {
  const [items, setItems] = useState<JoinerItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const contextRef = useRef<AudioContext | null>(null)
  const idRef = useRef(1)

  const getContext = () => {
    if (!contextRef.current) contextRef.current = new AudioContext()
    return contextRef.current
  }

  const first = items[0]
  const targetRate = first?.sampleRate ?? 0
  const targetChannels = first?.channels.length ?? 0
  const duration = totalDuration(items)
  const converted = items.some(
    (item) => item.sampleRate !== targetRate || item.channels.length !== targetChannels,
  )
  const exportSize =
    targetRate > 0 ? 44 + Math.round(duration * targetRate) * targetChannels * 2 : 0

  const addFiles = async (files: File[]) => {
    if (files.length === 0) return
    setLoading(true)
    setError('')
    setNotice('')

    const context = getContext()
    let next = [...items]
    let currentDuration = totalDuration(items)

    for (const file of files) {
      try {
        const buffer = await decodeAudioFile(file, context)
        if (currentDuration + buffer.duration > MAX_DURATION_SEC + 1e-6) {
          setError(
            `Суммарно больше ${MAX_DURATION_SEC / 60} минут. Файл «${file.name}» не добавлен.`,
          )
          continue
        }
        const channels: Channels = Array.from(
          { length: buffer.numberOfChannels },
          (_, index) => buffer.getChannelData(index).slice(),
        )
        next = [
          ...next,
          {
            id: `audio-${idRef.current}`,
            name: file.name,
            channels,
            sampleRate: buffer.sampleRate,
            size: file.size,
          },
        ]
        idRef.current += 1
        currentDuration += buffer.duration
      } catch (cause) {
        setError(
          cause instanceof Error
            ? `${file.name}: ${cause.message}`
            : `Не удалось прочитать «${file.name}».`,
        )
      }
    }

    setItems(next)
    setLoading(false)
  }

  const move = (index: number, delta: number) => {
    const target = index + delta
    if (target < 0 || target >= items.length) return
    const next = [...items]
    ;[next[index], next[target]] = [next[target], next[index]]
    setItems(next)
    setNotice('')
  }

  const remove = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id))
    setError('')
    setNotice('')
  }

  const clear = () => {
    setItems([])
    setError('')
    setNotice('Список очищен.')
  }

  const exportWav = (name: string) => {
    const result = concatAudio(items)
    if (!result) {
      setError('Добавьте хотя бы один файл.')
      return
    }
    if (result.duration > MAX_DURATION_SEC) {
      setError(`Итог длиннее ${MAX_DURATION_SEC / 60} минут. Уберите лишние файлы.`)
      return
    }

    const buffer = encodeWav(result.channels, result.sampleRate)
    const blob = new Blob([buffer], { type: 'audio/wav' })
    const safe = name.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'склейка'
    const fileName = safe.toLowerCase().endsWith('.wav') ? safe : `${safe}.wav`
    downloadBlob(blob, fileName)
    setError('')
    setNotice(
      `Скачан WAV: ${formatClock(result.duration)}, ${formatFileSize(blob.size)}.`,
    )
  }

  useEffect(() => {
    return () => {
      const context = contextRef.current
      contextRef.current = null
      if (context && context.state !== 'closed') void context.close()
    }
  }, [])

  return {
    items,
    loading,
    error,
    notice,
    duration,
    converted,
    targetRate,
    targetChannels,
    exportSize,
    addFiles,
    move,
    remove,
    clear,
    exportWav,
    itemDuration: (item: JoinerItem) => channelLength(item.channels) / item.sampleRate,
  }
}
