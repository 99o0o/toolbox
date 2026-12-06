import { useEffect, useRef, useState } from 'react'
import { decodeAudioFile } from '@/lib/audio/decode'
import {
  applyGain,
  changeSpeed,
  channelLength,
  fadeChannels,
  normalize,
  removeSilence,
  trimChannels,
  type Channels,
} from '@/lib/audio/edit'
import {
  clampScroll,
  clampZoom,
  visibleDuration,
  type Selection,
} from '@/lib/audio/peaks'
import { encodeWav } from '@/lib/audio/wav'
import { downloadBlob } from '@/lib/download'
import { formatClock, formatFileSize, formatNumber } from '@/lib/format'
import usePlayback from './usePlayback'

type Meta = { sampleRate: number; channels: number }

const DEFAULTS = {
  fadeIn: 0,
  fadeOut: 0,
  gainDb: 0,
  silenceDb: -45,
  silenceMinMs: 400,
  speed: 1,
}

export default function useAudioEditor() {
  const [fileName, setFileName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [meta, setMeta] = useState<Meta | null>(null)
  const [channels, setChannels] = useState<Channels | null>(null)
  const [selection, setSelection] = useState<Selection | null>(null)
  const [zoom, setZoom] = useState(1)
  const [scroll, setScroll] = useState(0)
  const [fadeIn, setFadeIn] = useState(DEFAULTS.fadeIn)
  const [fadeOut, setFadeOut] = useState(DEFAULTS.fadeOut)
  const [gainDb, setGainDb] = useState(DEFAULTS.gainDb)
  const [silenceDb, setSilenceDb] = useState(DEFAULTS.silenceDb)
  const [silenceMinMs, setSilenceMinMs] = useState(DEFAULTS.silenceMinMs)
  const [speed, setSpeed] = useState(DEFAULTS.speed)

  const sourceChannelsRef = useRef<Channels | null>(null)
  const loadTokenRef = useRef(0)
  const playback = usePlayback()

  const duration = channels && meta ? channelLength(channels) / meta.sampleRate : 0
  const exportSize = channels ? 44 + channelLength(channels) * channels.length * 2 : 0
  const baseName = fileName.replace(/\.[^.]+$/, '') || 'audio'
  const scrollLimit = Math.max(0, duration - visibleDuration(duration, zoom))

  const togglePlay = () => {
    if (!channels || !meta) return
    playback.toggle(channels, meta.sampleRate)
  }

  const seek = (time: number) => {
    playback.seek(time, duration)
  }

  const commit = (next: Channels) => {
    playback.reset()
    setChannels(next)
    setSelection(null)
    setScroll(0)
    setError('')
    setNotice('')
  }

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    const token = loadTokenRef.current + 1
    loadTokenRef.current = token
    setLoading(true)
    setError('')
    setNotice('')

    try {
      const context = playback.getContext()
      const buffer = await decodeAudioFile(file, context)
      if (loadTokenRef.current !== token) return

      playback.reset()
      const source = Array.from({ length: buffer.numberOfChannels }, (_, index) =>
        buffer.getChannelData(index).slice(),
      )
      sourceChannelsRef.current = source
      setFileName(file.name)
      setMeta({
        sampleRate: buffer.sampleRate,
        channels: buffer.numberOfChannels,
      })
      setChannels(source.map((channel) => channel.slice()))
      setSelection(null)
      setZoom(1)
      setScroll(0)
      setFadeIn(DEFAULTS.fadeIn)
      setFadeOut(DEFAULTS.fadeOut)
      setGainDb(DEFAULTS.gainDb)
      setSilenceDb(DEFAULTS.silenceDb)
      setSilenceMinMs(DEFAULTS.silenceMinMs)
      setSpeed(DEFAULTS.speed)
    } catch (cause) {
      if (loadTokenRef.current !== token) return
      setError(cause instanceof Error ? cause.message : 'Не удалось загрузить файл.')
    } finally {
      if (loadTokenRef.current === token) setLoading(false)
    }
  }

  const handleTrim = () => {
    if (!channels || !meta) return
    if (!selection) {
      setError('Сначала выделите участок на волне.')
      return
    }
    const next = trimChannels(
      channels,
      selection.start * meta.sampleRate,
      selection.end * meta.sampleRate,
    )
    if (channelLength(next) === 0) {
      setError('Выделение пустое.')
      return
    }
    commit(next)
    setNotice(`Обрезано до ${formatClock(channelLength(next) / meta.sampleRate)}.`)
  }

  const handleFade = () => {
    if (!channels || !meta) return
    if (fadeIn <= 0 && fadeOut <= 0) {
      setNotice('Укажите длительность фейда.')
      return
    }
    commit(fadeChannels(channels, meta.sampleRate, fadeIn, fadeOut))
    setNotice('Фейды применены.')
  }

  const handleGain = () => {
    if (!channels) return
    if (gainDb === 0) {
      setNotice('Громкость не менялась.')
      return
    }
    commit(applyGain(channels, gainDb))
    const sign = gainDb > 0 ? '+' : ''
    setNotice(`Громкость ${sign}${formatNumber(gainDb, 1)} дБ.`)
  }

  const handleNormalize = () => {
    if (!channels) return
    const result = normalize(channels, -1)
    if (result.gainDb === 0) {
      setNotice('Сигнал уже на уровне −1 dBFS или это тишина.')
      return
    }
    commit(result.channels)
    const sign = result.gainDb > 0 ? '+' : ''
    setNotice(`Нормализация: ${sign}${formatNumber(result.gainDb, 1)} дБ до −1 dBFS.`)
  }

  const handleSilence = () => {
    if (!channels || !meta) return
    const result = removeSilence(channels, meta.sampleRate, silenceDb, silenceMinMs)
    if (result.removedSec <= 0) {
      setNotice('Паузы длиннее порога не найдены.')
      return
    }
    commit(result.channels)
    setNotice(`Убрано ${formatClock(result.removedSec)} тишины.`)
  }

  const handleSpeed = () => {
    if (!channels || !meta) return
    if (speed === 1) {
      setNotice('Скорость не менялась.')
      return
    }
    const next = changeSpeed(channels, speed)
    commit(next)
    setNotice(
      `Скорость ${formatNumber(speed, 2)}×: ${formatClock(channelLength(next) / meta.sampleRate)}. Тон изменился.`,
    )
  }

  const resetAll = () => {
    const source = sourceChannelsRef.current
    if (!source) return
    playback.reset()
    setChannels(source.map((channel) => channel.slice()))
    setSelection(null)
    setZoom(1)
    setScroll(0)
    setFadeIn(DEFAULTS.fadeIn)
    setFadeOut(DEFAULTS.fadeOut)
    setGainDb(DEFAULTS.gainDb)
    setSilenceDb(DEFAULTS.silenceDb)
    setSilenceMinMs(DEFAULTS.silenceMinMs)
    setSpeed(DEFAULTS.speed)
    setError('')
    setNotice('Все правки сброшены.')
  }

  const changeZoom = (value: number) => {
    const next = clampZoom(value)
    setZoom(next)
    const visible = visibleDuration(duration, next)
    setScroll(clampScroll(playback.playhead - visible / 2, duration, next))
  }

  const changeScroll = (value: number) => {
    setScroll(clampScroll(value, duration, zoom))
  }

  const exportWav = (name: string) => {
    if (!channels || !meta) return
    const buffer = encodeWav(channels, meta.sampleRate)
    const blob = new Blob([buffer], { type: 'audio/wav' })
    const safe = name.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'audio'
    const finalName = safe.toLowerCase().endsWith('.wav') ? safe : `${safe}.wav`
    downloadBlob(blob, finalName)
    setNotice(`Скачан WAV: ${formatFileSize(blob.size)}.`)
  }

  useEffect(() => {
    setScroll((value) => clampScroll(value, duration, zoom))
  }, [duration, zoom])

  useEffect(() => {
    return () => {
      sourceChannelsRef.current = null
    }
  }, [])

  return {
    fileName,
    loading,
    error,
    notice,
    meta,
    channels,
    selection,
    zoom,
    scroll,
    playing: playback.playing,
    playhead: playback.playhead,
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
    setSelection: (value: Selection | null) => {
      setError('')
      setSelection(value)
    },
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
  }
}
