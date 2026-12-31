import { describe, expect, it } from 'vitest'
import { traceResult, traceScore } from './writing'

const SIZE = 20
const row = (y: number, from = 2, to = 17) =>
  Array.from({ length: SIZE * SIZE }, (_, i) => Math.floor(i / SIZE) === y && i % SIZE >= from && i % SIZE <= to)
const both = (a: boolean[], b: boolean[]) => a.map((v, i) => v || b[i]!)

describe('trace check', () => {
  const template = both(row(4), row(14))

  it('passes a close trace', () => {
    expect(traceResult(traceScore(template, both(row(5), row(13)), SIZE))).toBe('ok')
  })

  it('notices a missing stroke', () => {
    expect(traceResult(traceScore(template, row(4), SIZE))).toBe('missing')
  })

  it('notices scribbling over everything', () => {
    expect(traceResult(traceScore(template, template.map(() => true), SIZE))).toBe('stray')
  })

  it('treats an empty page as missing', () => {
    expect(traceResult(traceScore(template, template.map(() => false), SIZE))).toBe('missing')
  })
})
