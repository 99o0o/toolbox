import { describe, expect, it } from 'vitest'
import { evaluateExpression, ExpressionError } from './expression'

describe('evaluateExpression', () => {
  it('соблюдает приоритеты и скобки', () => {
    expect(evaluateExpression('2+2*2')).toBe(6)
    expect(evaluateExpression('(2+2)*2')).toBe(8)
    expect(evaluateExpression('10-4-3')).toBe(3)
    expect(evaluateExpression('12/3/2')).toBe(2)
  })

  it('считает степень справа налево и унарный минус', () => {
    expect(evaluateExpression('2^3^2')).toBe(512)
    expect(evaluateExpression('-2^2')).toBe(-4)
    expect(evaluateExpression('(-2)^2')).toBe(4)
    expect(evaluateExpression('2^-3')).toBe(0.125)
  })

  it('считает факториал и функции', () => {
    expect(evaluateExpression('3!')).toBe(6)
    expect(evaluateExpression('0!')).toBe(1)
    expect(evaluateExpression('sqrt(16)')).toBe(4)
    expect(evaluateExpression('log(1000)')).toBe(3)
    expect(evaluateExpression('ln(e)')).toBe(1)
    expect(evaluateExpression('abs(-7)')).toBe(7)
  })

  it('учитывает режим углов', () => {
    expect(evaluateExpression('sin(30)', 'deg')).toBeCloseTo(0.5, 10)
    expect(evaluateExpression('sin(pi/2)', 'rad')).toBeCloseTo(1, 10)
    expect(evaluateExpression('asin(0.5)', 'deg')).toBeCloseTo(30, 10)
    expect(evaluateExpression('cos(60)', 'deg')).toBeCloseTo(0.5, 10)
  })

  it('понимает константы, дроби и экспоненту', () => {
    expect(evaluateExpression('π')).toBeCloseTo(Math.PI, 12)
    expect(evaluateExpression('2e3')).toBe(2000)
    expect(evaluateExpression('.5+0.5')).toBe(1)
  })

  it('возвращает понятные ошибки', () => {
    expect(() => evaluateExpression('')).toThrow(ExpressionError)
    expect(() => evaluateExpression('2+')).toThrow(ExpressionError)
    expect(() => evaluateExpression('(2+2')).toThrow('закрывающей')
    expect(() => evaluateExpression('1/0')).toThrow('Деление на ноль')
    expect(() => evaluateExpression('foo(1)')).toThrow('Неизвестная функция')
    expect(() => evaluateExpression('1.5!')).toThrow('Факториал')
    expect(() => evaluateExpression('sqrt(-1)')).toThrow('Нет решения')
  })
})
