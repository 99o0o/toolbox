export type SplitOptions = {
  trim: boolean
  dropEmpty: boolean
}

export function parseDelimiter(input: string): string {
  return input.replace(/\\n/g, '\n').replace(/\\t/g, '\t')
}

export function splitByLength(text: string, length: number): string[] {
  const size = Math.floor(length)
  if (!text || !Number.isFinite(size) || size <= 0) return []
  const chars = Array.from(text)
  const parts: string[] = []
  for (let index = 0; index < chars.length; index += size) {
    parts.push(chars.slice(index, index + size).join(''))
  }
  return parts
}

export function splitByDelimiter(text: string, delimiter: string, options: SplitOptions): string[] {
  if (!text) return []
  if (delimiter === '') return [text]
  const parts = text.split(delimiter)
  return parts
    .map((part) => (options.trim ? part.trim() : part))
    .filter((part) => !options.dropEmpty || part !== '')
}

export function numberParts(parts: string[]): string[] {
  return parts.map((part, index) => `${index + 1}/${parts.length}. ${part}`)
}

export function joinParts(parts: string[]): string {
  return parts.join('\n\n')
}
