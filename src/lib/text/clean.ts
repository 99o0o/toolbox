export type CleanOptions = {
  collapseSpaces: boolean
  removeEmptyLines: boolean
  removeDuplicates: boolean
  removeInvisible: boolean
}

export type CaseMode = 'upper' | 'lower' | 'sentence' | 'title'

const INVISIBLE =
  // eslint-disable-next-line no-control-regex -- диапазоны управляющих символов нужны для очистки текста
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g

export function removeInvisible(text: string): string {
  return text.replace(INVISIBLE, '')
}

export function cleanText(text: string, options: CleanOptions): string {
  let result = text.replace(/\r\n?/g, '\n')
  if (options.removeInvisible) result = removeInvisible(result)

  let lines = result.split('\n')
  if (options.collapseSpaces) {
    lines = lines.map((line) => line.replace(/[ \t\u00a0]+/g, ' ').trim())
  }
  if (options.removeEmptyLines) {
    lines = lines.filter((line) => line.trim() !== '')
  }
  if (options.removeDuplicates) {
    const seen = new Set<string>()
    lines = lines.filter((line) => {
      if (line.trim() === '') return true
      if (seen.has(line)) return false
      seen.add(line)
      return true
    })
  }
  return lines.join('\n')
}

export function changeCase(text: string, mode: CaseMode): string {
  switch (mode) {
    case 'upper':
      return text.toLocaleUpperCase('ru')
    case 'lower':
      return text.toLocaleLowerCase('ru')
    case 'sentence':
      return text
        .toLocaleLowerCase('ru')
        .replace(/(^|[.!?]\s+|\n)([a-zа-яё])/g, (_match, prefix: string, letter: string) =>
          prefix + letter.toLocaleUpperCase('ru'),
        )
    case 'title':
      return text
        .toLocaleLowerCase('ru')
        .replace(/(^|[\s\-–—])([a-zа-яё])/g, (_match, prefix: string, letter: string) =>
          prefix + letter.toLocaleUpperCase('ru'),
        )
    default:
      return text
  }
}
