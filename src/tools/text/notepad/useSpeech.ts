import { useEffect, useRef, useState } from 'react'

type SpeechAlternative = { transcript: string }
type SpeechResult = { isFinal: boolean; length: number; [index: number]: SpeechAlternative }
type SpeechResultList = { length: number; [index: number]: SpeechResult }
type SpeechEvent = { resultIndex: number; results: SpeechResultList }
type SpeechErrorEvent = { error: string }

type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  onresult: ((event: SpeechEvent) => void) | null
  onend: (() => void) | null
  onerror: ((event: SpeechErrorEvent) => void) | null
}

type RecognitionCtor = new () => Recognition

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const holder = window as unknown as {
    SpeechRecognition?: RecognitionCtor
    webkitSpeechRecognition?: RecognitionCtor
  }
  return holder.SpeechRecognition ?? holder.webkitSpeechRecognition ?? null
}

function errorText(code: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Нет доступа к микрофону. Разрешите его в браузере.'
    case 'no-speech':
      return 'Речь не распознана, попробуйте ещё раз.'
    case 'network':
      return 'Распознавание требует сети.'
    case 'audio-capture':
      return 'Микрофон не найден.'
    default:
      return 'Не удалось распознать речь.'
  }
}

export function useSpeechInput(onText: (chunk: string) => void) {
  const [supported] = useState(() => getRecognitionCtor() !== null)
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  const recognition = useRef<Recognition | null>(null)

  useEffect(() => {
    return () => {
      recognition.current?.stop()
    }
  }, [])

  const stop = () => {
    recognition.current?.stop()
    setListening(false)
  }

  const start = () => {
    const Ctor = getRecognitionCtor()
    if (!Ctor) return
    setError('')
    const instance = new Ctor()
    instance.lang = 'ru-RU'
    instance.continuous = true
    instance.interimResults = false
    instance.onresult = (event) => {
      let chunk = ''
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index]
        if (result.isFinal) chunk += result[0].transcript
      }
      if (chunk.trim()) onText(chunk.trim())
    }
    instance.onend = () => setListening(false)
    instance.onerror = (event) => {
      setError(errorText(event.error))
      setListening(false)
    }
    recognition.current = instance
    try {
      instance.start()
      setListening(true)
    } catch {
      setError('Не удалось запустить микрофон.')
      setListening(false)
    }
  }

  return { supported, listening, error, start, stop }
}
