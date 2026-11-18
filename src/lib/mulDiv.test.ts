import { describe, expect, it } from 'vitest'
import { makeMulDiv } from './mulDiv'

function parseMul(expression: string) {
  const match = /^(\d+) × (\d+)$/.exec(expression)
  expect(match).not.toBeNull()
  return { x: Number(match![1]), y: Number(match![2]) }
}

function parseDiv(expression: string) {
  const match = /^(\d+) ÷ (\d+)$/.exec(expression)
  expect(match).not.toBeNull()
  return { dividend: Number(match![1]), divisor: Number(match![2]) }
}

describe('makeMulDiv', () => {
  it('easy is multiplication tables 1 to 10', () => {
    for (let i = 0; i < 60; i += 1) {
      const q = makeMulDiv('easy')
      const { x, y } = parseMul(String(q.expression))
      expect(q.column).toBeUndefined()
      expect(x).toBeGreaterThanOrEqual(1)
      expect(x).toBeLessThanOrEqual(10)
      expect(y).toBeGreaterThanOrEqual(1)
      expect(y).toBeLessThanOrEqual(10)
      expect(q.answer).toBe(x * y)
    }
  })

  it('medium uses 1–10 tables, and two-digit division is 直式', () => {
    let sawMul = false
    let sawDiv = false
    for (let i = 0; i < 80; i += 1) {
      const q = makeMulDiv('medium')
      const expr = String(q.expression)
      if (expr.includes('×')) {
        sawMul = true
        const { x, y } = parseMul(expr)
        expect(x).toBeLessThanOrEqual(10)
        expect(y).toBeLessThanOrEqual(10)
        expect(q.column).toBeUndefined()
        expect(q.answer).toBe(x * y)
      } else {
        sawDiv = true
        const { dividend, divisor } = parseDiv(expr)
        expect(divisor).toBeGreaterThanOrEqual(1)
        expect(divisor).toBeLessThanOrEqual(10)
        expect(Number(q.answer)).toBeGreaterThanOrEqual(1)
        expect(Number(q.answer)).toBeLessThanOrEqual(10)
        expect(dividend).toBe(divisor * Number(q.answer))
        if (Math.max(dividend, divisor) >= 10) {
          expect(q.column).toEqual({ a: dividend, b: divisor, op: '÷' })
        }
      }
    }
    expect(sawMul).toBe(true)
    expect(sawDiv).toBe(true)
  })

  it('hard is two-digit × one-digit without ones carry, or two-digit ÷, as 直式', () => {
    let sawMul = false
    let sawDiv = false
    for (let i = 0; i < 80; i += 1) {
      const q = makeMulDiv('hard')
      const expr = String(q.expression)
      if (expr.includes('×')) {
        sawMul = true
        const { x, y } = parseMul(expr)
        expect(x).toBeGreaterThanOrEqual(10)
        expect(x).toBeLessThanOrEqual(99)
        expect(y).toBeGreaterThanOrEqual(2)
        expect(y).toBeLessThanOrEqual(9)
        expect((x % 10) * y).toBeLessThan(10)
        expect(q.column).toEqual({ a: x, b: y, op: '×' })
        expect(q.answer).toBe(x * y)
      } else {
        sawDiv = true
        const { dividend, divisor } = parseDiv(expr)
        expect(divisor).toBeGreaterThanOrEqual(2)
        expect(divisor).toBeLessThanOrEqual(9)
        expect(Number(q.answer)).toBeGreaterThanOrEqual(2)
        expect(Number(q.answer)).toBeLessThanOrEqual(12)
        expect(dividend).toBe(divisor * Number(q.answer))
        if (Math.max(dividend, divisor) >= 10) {
          expect(q.column).toEqual({ a: dividend, b: divisor, op: '÷' })
        }
      }
    }
    expect(sawMul).toBe(true)
    expect(sawDiv).toBe(true)
  })

  it('expert is two-digit × with ones carry, or two-digit ÷, as 直式', () => {
    let sawMul = false
    let sawDiv = false
    for (let i = 0; i < 80; i += 1) {
      const q = makeMulDiv('expert')
      const expr = String(q.expression)
      if (expr.includes('×')) {
        sawMul = true
        expect(q.column?.op).toBe('×')
        const x = q.column!.a
        const y = q.column!.b
        expect(x).toBeGreaterThanOrEqual(10)
        expect(x).toBeLessThanOrEqual(99)
        expect(y).toBeGreaterThanOrEqual(2)
        expect(y).toBeLessThanOrEqual(9)
        expect((x % 10) * y).toBeGreaterThanOrEqual(10)
        expect(q.answer).toBe(x * y)
      } else {
        sawDiv = true
        expect(q.column?.op).toBe('÷')
        const { dividend, divisor } = parseDiv(expr)
        expect(Number(q.answer)).toBeGreaterThanOrEqual(10)
        expect(Number(q.answer)).toBeLessThanOrEqual(24)
        expect(dividend).toBe(divisor * Number(q.answer))
      }
    }
    expect(sawMul).toBe(true)
    expect(sawDiv).toBe(true)
  })
})
