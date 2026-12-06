export type AngleMode = 'deg' | 'rad'

export class ExpressionError extends Error {}

const FUNCTIONS: Record<string, (value: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sqrt: Math.sqrt,
  abs: Math.abs,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log10,
}

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  'π': Math.PI,
  e: Math.E,
}

class Parser {
  private index = 0
  private readonly source: string
  private readonly angle: AngleMode

  constructor(source: string, angle: AngleMode) {
    this.source = source
    this.angle = angle
  }

  parse(): number {
    this.skipSpaces()
    if (this.index >= this.source.length) throw new ExpressionError('Пустое выражение')
    const value = this.parseExpression()
    this.skipSpaces()
    if (this.index < this.source.length) {
      throw new ExpressionError(`Непонятный символ «${this.source[this.index]}»`)
    }
    return this.finish(value)
  }

  private finish(value: number): number {
    if (Number.isNaN(value)) throw new ExpressionError('Нет решения')
    if (!Number.isFinite(value)) throw new ExpressionError('Слишком большое число')
    return value
  }

  private parseExpression(): number {
    let value = this.parseTerm()
    for (;;) {
      this.skipSpaces()
      if (this.match('+')) value += this.parseTerm()
      else if (this.match('-')) value -= this.parseTerm()
      else return value
    }
  }

  private parseTerm(): number {
    let value = this.parseUnary()
    for (;;) {
      this.skipSpaces()
      if (this.match('*') || this.match('×')) {
        value *= this.parseUnary()
      } else if (this.match('/') || this.match('÷')) {
        const divisor = this.parseUnary()
        if (divisor === 0) throw new ExpressionError('Деление на ноль')
        value /= divisor
      } else if (this.matchWord('mod')) {
        const divisor = this.parseUnary()
        if (divisor === 0) throw new ExpressionError('Деление на ноль')
        value %= divisor
      } else {
        return value
      }
    }
  }

  private parseUnary(): number {
    this.skipSpaces()
    if (this.match('-')) return -this.parseUnary()
    if (this.match('+')) return this.parseUnary()
    return this.parsePower()
  }

  private parsePower(): number {
    const base = this.parsePostfix()
    this.skipSpaces()
    if (!this.match('^')) return base
    return Math.pow(base, this.parseUnary())
  }

  private parsePostfix(): number {
    let value = this.parsePrimary()
    this.skipSpaces()
    while (this.match('!')) value = factorial(value)
    return value
  }

  private parsePrimary(): number {
    this.skipSpaces()
    if (this.match('(')) {
      const value = this.parseExpression()
      this.skipSpaces()
      if (!this.match(')')) throw new ExpressionError('Не хватает закрывающей скобки')
      return value
    }

    const number = this.readNumber()
    if (number !== null) return number

    const word = this.readWord()
    if (!word) throw new ExpressionError('Ожидалось число')
    if (word in CONSTANTS) return CONSTANTS[word]
    const fn = FUNCTIONS[word]
    if (!fn) throw new ExpressionError(`Неизвестная функция «${word}»`)
    this.skipSpaces()
    if (!this.match('(')) throw new ExpressionError(`После «${word}» нужна скобка`)
    const argument = this.parseExpression()
    this.skipSpaces()
    if (!this.match(')')) throw new ExpressionError('Не хватает закрывающей скобки')
    return this.applyFunction(fn, argument)
  }

  private applyFunction(fn: (value: number) => number, value: number): number {
    if (this.angle === 'deg') {
      if (fn === Math.sin || fn === Math.cos || fn === Math.tan) {
        return fn((value * Math.PI) / 180)
      }
      if (fn === Math.asin || fn === Math.acos || fn === Math.atan) {
        return (fn(value) * 180) / Math.PI
      }
    }
    return fn(value)
  }

  private readNumber(): number | null {
    const rest = this.source.slice(this.index)
    const match = /^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|^\.\d+/.exec(rest)
    if (!match) return null
    this.index += match[0].length
    return Number(match[0])
  }

  private readWord(): string {
    const rest = this.source.slice(this.index)
    const match = /^[a-zA-Zπ]+/.exec(rest)
    if (!match) return ''
    this.index += match[0].length
    return match[0].toLowerCase()
  }

  private matchWord(word: string): boolean {
    this.skipSpaces()
    const rest = this.source.slice(this.index).toLowerCase()
    if (!rest.startsWith(word)) return false
    const next = rest[word.length]
    if (next && /[a-zа-яπ]/i.test(next)) return false
    this.index += word.length
    return true
  }

  private match(char: string): boolean {
    if (this.source[this.index] !== char) return false
    this.index += 1
    return true
  }

  private skipSpaces(): void {
    while (/\s/.test(this.source[this.index] ?? '')) this.index += 1
  }
}

function factorial(value: number): number {
  if (!Number.isInteger(value) || value < 0 || value > 170) {
    throw new ExpressionError('Факториал только для целых от 0 до 170')
  }
  let result = 1
  for (let i = 2; i <= value; i += 1) result *= i
  return result
}

export function evaluateExpression(source: string, angle: AngleMode = 'rad'): number {
  return new Parser(source, angle).parse()
}
