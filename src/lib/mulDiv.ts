import type { Difficulty, Question } from '../types'
import { columnPrompt, twoDigitColumn } from './column'
import { randInt } from './random'

function timesTableMul(): { x: number; y: number } {
  return { x: randInt(1, 10), y: randInt(1, 10) }
}

function tableDiv(): { dividend: number; divisor: number; quotient: number } {
  const divisor = randInt(1, 10)
  const quotient = randInt(1, 10)
  return { dividend: divisor * quotient, divisor, quotient }
}

function twoDigitTimesOneNoCarry(): { x: number; y: number } {
  const y = randInt(2, 9)
  const maxOnes = Math.max(0, Math.min(9, Math.floor(9 / y)))
  const xOnes = randInt(0, maxOnes)
  const xTens = randInt(1, 9)
  return { x: xTens * 10 + xOnes, y }
}

function twoDigitTimesOneWithCarry(): { x: number; y: number } {
  const y = randInt(2, 9)
  const minOnes = Math.ceil(10 / y)
  const xOnes = randInt(minOnes, 9)
  const xTens = randInt(1, 9)
  return { x: xTens * 10 + xOnes, y }
}

function twoDigitDiv(minQuotient: number, maxQuotient: number): {
  dividend: number
  divisor: number
  quotient: number
} {
  for (let i = 0; i < 24; i += 1) {
    const divisor = randInt(2, 9)
    const quotient = randInt(minQuotient, maxQuotient)
    const dividend = divisor * quotient
    if (dividend >= 10) return { dividend, divisor, quotient }
  }
  return { dividend: 36, divisor: 3, quotient: 12 }
}

export function makeMulDiv(difficulty: Difficulty): Question {
  if (difficulty === 'easy') {
    const { x, y } = timesTableMul()
    return {
      prompt: '乘出嚟係幾多？',
      expression: `${x} × ${y}`,
      answer: x * y,
      input: 'number',
    }
  }

  if (difficulty === 'expert') {
    if (Math.random() < 0.5) {
      const { x, y } = twoDigitTimesOneWithCarry()
      return {
        prompt: columnPrompt('×'),
        expression: `${x} × ${y}`,
        column: { a: x, b: y, op: '×' },
        answer: x * y,
        input: 'number',
      }
    }
    const { dividend, divisor, quotient } = twoDigitDiv(10, 24)
    return {
      prompt: columnPrompt('÷'),
      expression: `${dividend} ÷ ${divisor}`,
      column: twoDigitColumn(dividend, divisor, '÷'),
      answer: quotient,
      input: 'number',
    }
  }

  if (difficulty === 'hard') {
    if (Math.random() < 0.5) {
      const { x, y } = twoDigitTimesOneNoCarry()
      return {
        prompt: columnPrompt('×'),
        expression: `${x} × ${y}`,
        column: { a: x, b: y, op: '×' },
        answer: x * y,
        input: 'number',
      }
    }
    const { dividend, divisor, quotient } = twoDigitDiv(2, 12)
    return {
      prompt: columnPrompt('÷'),
      expression: `${dividend} ÷ ${divisor}`,
      column: twoDigitColumn(dividend, divisor, '÷'),
      answer: quotient,
      input: 'number',
    }
  }

  const wantMul = Math.random() < 0.5
  if (wantMul) {
    const { x, y } = timesTableMul()
    return {
      prompt: '乘出嚟係幾多？',
      expression: `${x} × ${y}`,
      answer: x * y,
      input: 'number',
    }
  }

  const { dividend, divisor, quotient } = tableDiv()
  const column = twoDigitColumn(dividend, divisor, '÷')
  return {
    prompt: column ? columnPrompt('÷') : '除出嚟係幾多？',
    expression: `${dividend} ÷ ${divisor}`,
    column,
    answer: quotient,
    input: 'number',
  }
}
