export type DiffPart = {
  type: 'same' | 'add' | 'remove'
  text: string
}

export const DIFF_WORD_LIMIT = 1500

export function tokenizeWords(text: string): string[] {
  const trimmed = text.trim()
  return trimmed ? trimmed.split(/\s+/) : []
}

export function diffWords(before: string, after: string): DiffPart[] {
  const a = tokenizeWords(before)
  const b = tokenizeWords(after)
  if (a.length > DIFF_WORD_LIMIT || b.length > DIFF_WORD_LIMIT) {
    throw new Error('too-long')
  }

  const width = b.length + 1
  const table = new Uint16Array((a.length + 1) * width)
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      table[i * width + j] =
        a[i] === b[j]
          ? table[(i + 1) * width + j + 1] + 1
          : Math.max(table[(i + 1) * width + j], table[i * width + j + 1])
    }
  }

  const parts: DiffPart[] = []
  const push = (type: DiffPart['type'], text: string) => {
    const last = parts[parts.length - 1]
    if (last && last.type === type) last.text += ` ${text}`
    else parts.push({ type, text })
  }

  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      push('same', a[i])
      i += 1
      j += 1
    } else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) {
      push('remove', a[i])
      i += 1
    } else {
      push('add', b[j])
      j += 1
    }
  }
  while (i < a.length) {
    push('remove', a[i])
    i += 1
  }
  while (j < b.length) {
    push('add', b[j])
    j += 1
  }

  return parts
}
