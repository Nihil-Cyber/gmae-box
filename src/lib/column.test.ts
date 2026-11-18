import { describe, expect, it } from 'vitest'
import {
  bumpCarry,
  columnPrompt,
  mulCarryIn,
  placeCoach,
  twoDigitColumn,
  typedFromOnes,
} from './column'

describe('column helpers', () => {
  it('only stacks two-digit problems', () => {
    expect(twoDigitColumn(8, 7, '+')).toBeUndefined()
    expect(twoDigitColumn(15, 6, '-')).toEqual({ a: 15, b: 6, op: '-' })
    expect(twoDigitColumn(24, 3, '×')).toEqual({ a: 24, b: 3, op: '×' })
    expect(twoDigitColumn(72, 3, '÷')).toEqual({ a: 72, b: 3, op: '÷' })
  })

  it('reads digits from the ones place first', () => {
    expect(typedFromOnes('')).toBe('')
    expect(typedFromOnes('4')).toBe('4')
    expect(typedFromOnes('42')).toBe('24')
    expect(typedFromOnes('001')).toBe('100')
  })

  it('tells the child to start from the ones place', () => {
    expect(columnPrompt('+')).toMatch(/個位/)
    expect(columnPrompt('÷')).toMatch(/長除法/)
  })

  it('coaches the current column without giving the written digit', () => {
    const add = placeCoach('+', 18, 27, 0, 2)
    expect(add.title).toMatch(/個位/)
    expect(add.lines.join('')).toMatch(/8 \+ 7/)
    expect(add.lines.join('')).toMatch(/進/)
    expect(add.speak).not.toMatch(/寫 5/)

    const sub = placeCoach('-', 52, 18, 0, 2)
    expect(sub.lines.join('')).toMatch(/借/)
    expect(sub.lines.join('')).toMatch(/12 − 8/)

    const mul = placeCoach('×', 49, 8, 0, 3)
    expect(mul.lines.join('')).toMatch(/8 去乘/)
    expect(mul.lines.join('')).toMatch(/進位唔一定係 1/)
    expect(mul.speak).not.toMatch(/寫 2/)
  })

  it('multiplication carry can be more than 1', () => {
    expect(mulCarryIn(49, 8, 1)).toBe(7)
    expect(mulCarryIn(67, 8, 1)).toBe(5)
    expect(mulCarryIn(67, 8, 2)).toBe(5)
    expect(bumpCarry(0)).toBe(1)
    expect(bumpCarry(1)).toBe(2)
    expect(bumpCarry(8)).toBe(9)
    expect(bumpCarry(9)).toBe(0)
  })
})
