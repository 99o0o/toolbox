import { useEffect, useRef, useState } from 'react'
import {
  EMPTY_TAGS,
  readTags,
  validateMp3,
  writeTags,
  type Mp3Picture,
  type Mp3Tags,
} from '@/lib/audio/tags'
import { downloadBlob } from '@/lib/download'
import { formatFileSize } from '@/lib/format'

export type TagField = 'title' | 'artist' | 'album' | 'year' | 'genre'

const MAX_COVER_BYTES = 5 * 1024 * 1024

function outputName(name: string): string {
  const base = name.replace(/\.[^.]+$/, '') || 'audio'
  return `${base}-tags.mp3`
}

export default function useMp3Tags() {
  const [file, setFile] = useState<File | null>(null)
  const [tags, setTags] = useState<Mp3Tags>({ ...EMPTY_TAGS })
  const [cover, setCover] = useState<Mp3Picture | null>(null)
  const [coverUrl, setCoverUrl] = useState('')
  const [outName, setOutName] = useState('audio-tags.mp3')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [size, setSize] = useState(0)
  const [savedSize, setSavedSize] = useState(0)

  const coverUrlRef = useRef('')
  const loadTokenRef = useRef(0)

  const applyCover = (next: Mp3Picture | null) => {
    if (coverUrlRef.current) URL.revokeObjectURL(coverUrlRef.current)
    if (next) {
      const url = URL.createObjectURL(new Blob([next.data], { type: next.mime }))
      coverUrlRef.current = url
      setCoverUrl(url)
    } else {
      coverUrlRef.current = ''
      setCoverUrl('')
    }
    setCover(next)
  }

  const selectFile = async (next: File | undefined) => {
    if (!next) return
    const problem = validateMp3(next)
    if (problem) {
      setError(problem)
      return
    }

    const token = loadTokenRef.current + 1
    loadTokenRef.current = token
    setFile(next)
    setSize(next.size)
    setOutName(outputName(next.name))
    setSavedSize(0)
    setError('')
    setNotice('')
    setLoading(true)

    try {
      const read = await readTags(next)
      if (loadTokenRef.current !== token) return
      setTags(read)
      applyCover(read.picture)
      setNotice('Теги прочитаны.')
    } catch {
      if (loadTokenRef.current !== token) return
      setTags({ ...EMPTY_TAGS })
      applyCover(null)
      setNotice('Теги не найдены — можно заполнить с нуля.')
    } finally {
      if (loadTokenRef.current === token) setLoading(false)
    }
  }

  const updateTag = (field: TagField, value: string) => {
    setTags((current) => ({ ...current, [field]: value }))
    setNotice('')
  }

  const selectCover = async (next: File | undefined) => {
    if (!next) return
    if (!next.type.startsWith('image/')) {
      setError('Обложка должна быть картинкой: JPEG, PNG или WEBP.')
      return
    }
    if (next.size > MAX_COVER_BYTES) {
      setError(`Обложка больше ${formatFileSize(MAX_COVER_BYTES)}.`)
      return
    }

    try {
      const data = new Uint8Array(await next.arrayBuffer())
      applyCover({ data, mime: next.type || 'image/jpeg' })
      setError('')
      setNotice('Обложка выбрана.')
    } catch {
      setError('Не удалось прочитать обложку.')
    }
  }

  const removeCover = () => {
    applyCover(null)
    setNotice('Обложка убрана.')
  }

  const save = async () => {
    if (!file) {
      setError('Сначала выберите MP3.')
      return
    }

    setSaving(true)
    setError('')
    setNotice('')
    try {
      const blob = await writeTags(file, tags, cover)
      const mp3 = blob.type === 'audio/mpeg' ? blob : new Blob([blob], { type: 'audio/mpeg' })
      const safe = outName.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'audio-tags'
      const name = safe.toLowerCase().endsWith('.mp3') ? safe : `${safe}.mp3`
      downloadBlob(mp3, name)
      setSavedSize(mp3.size)
      setNotice(`Скачан MP3: ${formatFileSize(mp3.size)}. Звук не перекодирован.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось записать теги.')
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    return () => {
      if (coverUrlRef.current) URL.revokeObjectURL(coverUrlRef.current)
      coverUrlRef.current = ''
    }
  }, [])

  return {
    file,
    tags,
    cover,
    coverUrl,
    outName,
    setOutName,
    loading,
    saving,
    error,
    notice,
    size,
    savedSize,
    selectFile,
    updateTag,
    selectCover,
    removeCover,
    save,
  }
}
