import { describe, expect, it } from 'vitest'
import { longDivCoach, longDivScratch, longDivSteps, placeNumber } from './longDiv'

describe('long division', () => {
  it('plans 72 ÷ 3 from the left', () => {
    const steps = longDivSteps(72, 3)
    expect(steps).toEqual([
      { window: 7, align: 0, place: 1, skipped: [] },
      { window: 12, align: 1, place: 0, skipped: [] },
    ])
  })

  it('skips a leading digit that the divisor cannot enter', () => {
    const steps = longDivSteps(36, 4)
    expect(steps).toEqual([{ window: 36, align: 1, place: 0, skipped: [3] }])
  })

  it('handles a three-digit dividend', () => {
    const steps = longDivSteps(216, 9)
    expect(steps.map((s) => s.window)).toEqual([21, 36])
    expect(steps[0]?.skipped).toEqual([2])
  })

  it('places a number under the current column', () => {
    expect(placeNumber(18, 1, 3)).toEqual(['1', '8', ''])
    expect(placeNumber(6, 0, 2)).toEqual(['6', ''])
  })

  it('marks a too-big quotient digit as over', () => {
    const scratch = longDivScratch(72, 3, '3')
    expect(scratch[0]).toMatchObject({ product: 9, window: 7, status: 'over' })
  })

  it('coaches without saying the quotient digit', () => {
    const first = longDivCoach(72, 3, '')
    expect(first.title).toMatch(/左邊/)
    expect(first.lines.join('')).toMatch(/先睇 7/)
    expect(first.speak).not.toMatch(/寫 2/)

    const skip = longDivCoach(36, 4, '')
    expect(skip.lines.join('')).toMatch(/入唔到/)
    expect(skip.speak).not.toMatch(/寫 9/)
  })
})
