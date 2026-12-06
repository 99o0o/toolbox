export type MorseAlphabet = 'ru' | 'lat'

const LATIN: Record<string, string> = {
  a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.',
  h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.',
  o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-',
  v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..',
}

const CYRILLIC: Record<string, string> = {
  а: '.-', б: '-...', в: '.--', г: '--.', д: '-..', е: '.', ж: '...-',
  з: '--..', и: '..', й: '.---', к: '-.-', л: '.-..', м: '--', н: '-.',
  о: '---', п: '.--.', р: '.-.', с: '...', т: '-', у: '..-', ф: '..-.',
  х: '....', ц: '-.-.', ч: '---.', ш: '----', щ: '--.-', ъ: '--.--',
  ы: '-.--', ь: '-..-', э: '..-..', ю: '..--', я: '.-.-',
}

const COMMON: Record<string, string> = {
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', '/': '-..-.',
  '-': '-....-', ':': '---...', ';': '-.-.-.', "'": '.----.', '"': '.-..-.',
  '(': '-.--.', ')': '-.--.-', '@': '.--.-.', '=': '-...-', '+': '.-.-.',
}

function table(alphabet: MorseAlphabet): Record<string, string> {
  return alphabet === 'ru' ? { ...CYRILLIC, ...COMMON } : { ...LATIN, ...COMMON }
}

export function encodeMorse(text: string, alphabet: MorseAlphabet): string {
  const map = table(alphabet)
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      Array.from(word, (char) => map[char.toLowerCase()] ?? char).join(' '),
    )
    .join(' / ')
}

export function decodeMorse(code: string, alphabet: MorseAlphabet): string {
  const reverse = new Map(
    Object.entries(table(alphabet)).map(([char, morse]) => [morse, char.toUpperCase()]),
  )
  return code
    .trim()
    .split(/\s*\/\s*/)
    .filter(Boolean)
    .map((word) =>
      word
        .split(/\s+/)
        .filter(Boolean)
        .map((token) => reverse.get(token) ?? '?')
        .join(''),
    )
    .join(' ')
}
