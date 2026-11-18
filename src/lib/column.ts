import type { ColumnOp, ColumnProblem } from '../types'

export const PLACE_NAMES = ['個位', '十位', '百位', '千位'] as const

export type PlaceCoach = {
  title: string
  lines: string[]
  speak: string
}

export function twoDigitColumn(
  a: number,
  b: number,
  op: ColumnOp,
): ColumnProblem | undefined {
  if (Math.max(a, b) < 10) return undefined
  return { a, b, op }
}

export function columnPrompt(op: ColumnOp): string {
  if (op === '+') return '用直式加，由個位寫起。'
  if (op === '-') return '用直式減，由個位寫起。'
  if (op === '×') return '用直式乘，由個位寫起。'
  return '用長除法，由左邊寫起。'
}

export function typedFromOnes(onesFirst: string): string {
  if (!onesFirst) return ''
  return String(Number(onesFirst.split('').reverse().join('')))
}

export function digitAt(n: number, place: number): number {
  return Math.floor(Math.abs(n) / 10 ** place) % 10
}

export function addCarryIn(a: number, b: number, place: number): number {
  let carry = 0
  for (let p = 0; p < place; p += 1) {
    carry = digitAt(a, p) + digitAt(b, p) + carry >= 10 ? 1 : 0
  }
  return carry
}

export function mulCarryIn(a: number, factor: number, place: number): number {
  let carry = 0
  for (let p = 0; p < place; p += 1) {
    carry = Math.floor((digitAt(a, p) * factor + carry) / 10)
  }
  return carry
}

export function subBorrowIn(a: number, b: number, place: number): number {
  let borrow = 0
  for (let p = 0; p < place; p += 1) {
    borrow = digitAt(a, p) - borrow < digitAt(b, p) ? 1 : 0
  }
  return borrow
}

export function markAt(op: ColumnOp, a: number, b: number, placeFromRight: number): boolean {
  if (placeFromRight <= 0) return false
  if (op === '+') return addCarryIn(a, b, placeFromRight) === 1
  if (op === '×') return mulCarryIn(a, b, placeFromRight) > 0
  if (op === '-') return subBorrowIn(a, b, placeFromRight) === 1
  return false
}

/** Scratch carry digit: empty → 1 → … → 9 → empty. */
export function bumpCarry(n = 0): number {
  return n >= 9 ? 0 : n + 1
}

function placeTitle(place: number, need: number): string {
  const name = PLACE_NAMES[place] ?? '下一位'
  const side = place === 0 ? '最右邊' : place === need - 1 ? '最左邊' : '中間'
  return `第 ${place + 1} 步 · ${name}（${side}黃色格）`
}

export function placeCoach(
  op: ColumnOp,
  a: number,
  b: number,
  place: number,
  need: number,
): PlaceCoach {
  if (place < 0 || place >= need) {
    return {
      title: '寫好喇',
      lines: ['每個位都寫咗。對吓直式，睇下啱唔啱。'],
      speak: '每個位都寫咗。對吓直式，睇下啱唔啱。',
    }
  }

  const name = PLACE_NAMES[place] ?? '呢一位'
  const da = digitAt(a, place)
  const db = digitAt(b, place)
  const title = placeTitle(place, need)
  const start = place === 0 ? ['由最右邊個位開始。'] : []

  if (op === '+') {
    const cin = addCarryIn(a, b, place)
    const extra = cin ? `，再加個位進嚟嘅 1` : ''
    const over = da + db + cin >= 10
    const lines = [
      ...start,
      `對住黃色格上面：${da} + ${db}${extra}。`,
      over
        ? '加埋如果有兩位數，黃色格只寫個位；左邊上面虛線格可以撳，記低要進 1。'
        : '加出嚟幾多，就寫幾多喺黃色格。',
    ]
    return { title, lines, speak: `${title}。${lines.join('')}` }
  }

  if (op === '-') {
    const bin = subBorrowIn(a, b, place)
    const left = da - bin
    const needBorrow = left < db
    const lines = [...start]
    if (bin) lines.push(`${name}已經借咗 1 畀右邊，${da} 而家當 ${left}。`)
    if (needBorrow) {
      lines.push(`${left} 細過 ${db}，唔夠減。向左邊借 1，變成 ${left + 10} − ${db}。`)
      lines.push('減出嚟幾多，寫喺黃色格。上面虛線格可以撳，記低借咗 1。')
    } else {
      lines.push(`對住黃色格上面：${left} − ${db}。減出嚟幾多就寫幾多。`)
    }
    return { title, lines, speak: `${title}。${lines.join('')}` }
  }

  if (op === '×') {
    const cin = mulCarryIn(a, b, place)
    const hasDigit = Math.floor(a / 10 ** place) > 0 || place === 0
    const extra = cin ? '，再加右邊進嚟嘅數' : ''
    const over = da * b + cin >= 10
    const lines = [...start]
    if (!hasDigit && cin) {
      lines.push('呢一格上面冇數字，只係寫前面乘完剩低嘅進位。進位幾多就寫幾多。')
    } else {
      lines.push(`用 ${b} 去乘 ${name}嘅 ${da}${extra}。`)
      lines.push(
        over
          ? '乘出嚟如果有兩位數，黃色格只寫個位。進位唔一定係 1：上面虛線格連撳會 1、2、3 咁加，或者撳「進位寫幾多」。'
          : '乘出嚟幾多，就寫幾多喺黃色格。',
      )
    }
    return { title, lines, speak: `${title}。${lines.join('')}` }
  }

  return {
    title,
    lines: ['除法用長除法，由左邊寫起。'],
    speak: `${title}。除法用長除法，由左邊寫起。`,
  }
}
