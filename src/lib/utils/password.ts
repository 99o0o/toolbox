export type PasswordOptions = {
  length: number
  lowercase: boolean
  uppercase: boolean
  digits: boolean
  symbols: boolean
  avoidSimilar: boolean
}

const SETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/|~',
}

const SIMILAR = /[il1Lo0O]/g

function secureRandomInt(max: number): number {
  if (max <= 0) return 0
  const source = globalThis.crypto
  if (!source?.getRandomValues) return Math.floor(Math.random() * max)
  const limit = Math.floor(0x1_0000_0000 / max) * max
  const buffer = new Uint32Array(1)
  let value: number
  do {
    source.getRandomValues(buffer)
    value = buffer[0]
  } while (value >= limit)
  return value % max
}

function shuffle(text: string[], randomInt: (max: number) => number): string[] {
  for (let index = text.length - 1; index > 0; index -= 1) {
    const swap = randomInt(index + 1)
    ;[text[index], text[swap]] = [text[swap], text[index]]
  }
  return text
}

export function generatePassword(
  options: PasswordOptions,
  randomInt: (max: number) => number = secureRandomInt,
): string {
  const alphabets: string[] = []
  for (const key of ['lowercase', 'uppercase', 'digits', 'symbols'] as const) {
    if (!options[key]) continue
    const alphabet = options.avoidSimilar ? SETS[key].replace(SIMILAR, '') : SETS[key]
    if (alphabet) alphabets.push(alphabet)
  }
  if (!alphabets.length) throw new Error('Выберите хотя бы один тип символов')

  const length = Math.min(64, Math.max(8, Number.isFinite(options.length) ? Math.trunc(options.length) : 16))
  const combined = alphabets.join('')
  const result = alphabets.map((alphabet) => alphabet[randomInt(alphabet.length)])
  while (result.length < length) result.push(combined[randomInt(combined.length)])
  return shuffle(result, randomInt).join('')
}

export function passwordStrength(password: string): { score: number; label: string } {
  if (!password) return { score: 0, label: '—' }
  let pool = 0
  if (/[a-z]/.test(password)) pool += 26
  if (/[A-Z]/.test(password)) pool += 26
  if (/\d/.test(password)) pool += 10
  if (/[^a-zA-Z0-9]/.test(password)) pool += 20
  const bits = password.length * Math.log2(Math.max(2, pool))
  if (bits < 40) return { score: 0, label: 'Слабый' }
  if (bits < 60) return { score: 1, label: 'Средний' }
  if (bits < 80) return { score: 2, label: 'Хороший' }
  return { score: 3, label: 'Надёжный' }
}
