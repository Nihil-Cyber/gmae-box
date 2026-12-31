import { describe, expect, it } from 'vitest'
import { addMissed, parseMissed } from '../missed'
import { K3_MAKERS, applyOps, countSquares, makeK3, makeMaze } from './index'

const LEVELS = ['easy', 'medium', 'hard'] as const

describe('K3 maths', () => {
  it('always offers one right answer among distinct choices', () => {
    for (const level of LEVELS) {
      for (const make of K3_MAKERS[level]) {
        for (let i = 0; i < 300; i += 1) {
          const q = make('小明')
          const where = `${make.name} ${JSON.stringify(q)}`
          expect(q.choices!.length, where).toBeGreaterThanOrEqual(3)
          expect(q.choices!.length, where).toBeLessThanOrEqual(4)
          expect(new Set(q.choices).size, where).toBe(q.choices!.length)
          expect(q.choices, where).toContain(q.answer)
          expect(where).not.toMatch(/undefined|NaN/)
          if (q.choiceArt) {
            const art = q.choices!.map((c) => JSON.stringify(q.choiceArt![c]))
            expect(new Set(art).size, where).toBe(q.choices!.length)
          }
        }
      }
    }
  })

  it('has arithmetic that adds up', () => {
    for (let i = 0; i < 400; i += 1) {
      for (const level of LEVELS) {
        const q = makeK3(level)
        if (!q.expression) continue
        const calc = (text: string) =>
          text.split(' ').reduce(
            (acc, part) => (/^\d+$/.test(part) ? { n: acc.n + acc.sign * Number(part), sign: 1 } : { ...acc, sign: /[−－]/.test(part) ? -1 : 1 }),
            { n: 0, sign: 1 },
          ).n
        if (q.expression.includes('○')) {
          const [a, b, c, total] = q.expression.match(/\d+/g)!.map(Number)
          const right = q.choices!.filter((ops) => applyOps(a!, b!, c!, ops) === total)
          expect(right).toEqual([q.answer])
          continue
        }
        const [left, right = String(q.answer)] = q.expression.replace('？', String(q.answer)).split(' = ')
        expect(calc(left!), q.expression).toBe(Number(right))
      }
    }
  })

  it('leads every maze start to exactly one exit', () => {
    for (let i = 0; i < 200; i += 1) {
      const { maze, answer } = makeMaze()
      const seen = new Set([maze.start])
      for (const cell of seen) for (const next of maze.open[cell]!) seen.add(next)
      expect(maze.exits.filter((exit) => seen.has(exit.cell)).map((exit) => exit.pic)).toEqual([answer])
    }
  })

  it('counts big squares as well as small ones', () => {
    expect(countSquares([[0, 0], [0, 1], [1, 0], [1, 1]])).toBe(5)
    expect(countSquares([[0, 0], [0, 1], [0, 2]])).toBe(3)
  })

  it('goes through every question type before repeating one', () => {
    const seen = Array.from({ length: K3_MAKERS.medium.length }, () => makeK3('medium').prompt.replace(/[\d\s]/g, ''))
    expect(new Set(seen).size).toBeGreaterThan(10)
  })

  it('survives the wrong-answer book, keeping same-prompt questions apart', () => {
    const maze = K3_MAKERS.hard.find((make) => make.name === 'mazeQuestion')!
    const qs = [maze('小明'), maze('小明')]
    const list = qs.reduce((all, question) => addMissed(all, { game: 'k3math', skill: 'hard', question }), parseMissed([]))
    expect(list).toHaveLength(2)
    expect(parseMissed(JSON.parse(JSON.stringify(list)))).toEqual(list)
  })
})
