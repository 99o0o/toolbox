export type TextStats = {
  chars: number
  charsNoSpaces: number
  words: number
  lines: number
}

export function countText(text: string): TextStats {
  const chars = Array.from(text).length
  const charsNoSpaces = Array.from(text.replace(/\s/g, '')).length
  const trimmed = text.trim()
  const words = trimmed ? trimmed.split(/\s+/).length : 0
  const lines = text === '' ? 0 : text.split('\n').length
  return { chars, charsNoSpaces, words, lines }
}
