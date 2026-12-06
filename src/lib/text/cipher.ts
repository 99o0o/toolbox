const LATIN = 'abcdefghijklmnopqrstuvwxyz'
const CYRILLIC = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя'

function alphabetFor(char: string): string | null {
  const lower = char.toLowerCase()
  if (LATIN.includes(lower)) return LATIN
  if (CYRILLIC.includes(lower)) return CYRILLIC
  return null
}

function shiftLetter(char: string, shift: number): string {
  const alphabet = alphabetFor(char)
  if (!alphabet) return char
  const lower = char.toLowerCase()
  const size = alphabet.length
  const index = alphabet.indexOf(lower)
  const next = alphabet[(((index + shift) % size) + size) % size]
  return char === lower ? next : next.toUpperCase()
}

export function caesar(text: string, shift: number): string {
  if (!Number.isFinite(shift)) return text
  return Array.from(text, (char) => shiftLetter(char, Math.trunc(shift))).join('')
}

export function atbash(text: string): string {
  return Array.from(text, (char) => {
    const alphabet = alphabetFor(char)
    if (!alphabet) return char
    const lower = char.toLowerCase()
    const next = alphabet[alphabet.length - 1 - alphabet.indexOf(lower)]
    return char === lower ? next : next.toUpperCase()
  }).join('')
}

function keyShifts(key: string): number[] {
  const shifts: number[] = []
  for (const char of Array.from(key)) {
    const alphabet = alphabetFor(char)
    if (alphabet) shifts.push(alphabet.indexOf(char.toLowerCase()))
  }
  if (!shifts.length) throw new Error('Ключ должен содержать хотя бы одну букву')
  return shifts
}

export function vigenere(text: string, key: string, decrypt = false): string {
  const shifts = keyShifts(key)
  const sign = decrypt ? -1 : 1
  let keyIndex = 0
  return Array.from(text, (char) => {
    if (!alphabetFor(char)) return char
    const shift = shifts[keyIndex % shifts.length] * sign
    keyIndex += 1
    return shiftLetter(char, shift)
  }).join('')
}
