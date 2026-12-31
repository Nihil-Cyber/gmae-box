import { describe, expect, it } from 'vitest'
import { wordPictureSrc } from '../../components/WordPicture'
import type { Question } from '../../types'
import { emptyQuiz } from '../../types'
import { addMissed, parseMissed } from '../missed'
import { maxSkill } from '../skill'
import { LITERACY_GAMES } from './index'
import { LOOKALIKE_PAIRS, findAnswer } from './find'
import { MEMORY_ITEMS } from './memory'
import { COMPOUNDS, FAMILIES, RADICALS, makeRadical } from './radical'
import { ORDER_JOIN, SENTENCES } from './sentence'
import { JYUTPING, makeSound, splitJyutping } from './sound'

const LEVELS = ['easy', 'medium', 'hard'] as const

function checkShape(q: Question) {
  expect(q.explain).toBeTruthy()
  if (q.input === 'choice') {
    expect(q.choices).toHaveLength(4)
    expect(new Set(q.choices).size).toBe(4)
    expect(q.choices).toContain(q.answer)
    return
  }
  if (q.input === 'order') {
    const ids = q.tiles!.map((tile) => tile.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const order of [String(q.answer), ...(q.accept ?? [])]) {
      expect(order.split(ORDER_JOIN).every((id) => ids.includes(id))).toBe(true)
    }
    return
  }
  expect(q.input).toBe('find')
  expect(String(q.answer).split(',').length).toBeGreaterThanOrEqual(3)
}

describe('literacy games', () => {
  for (const game of LITERACY_GAMES) {
    for (const level of LEVELS) {
      it(`${game.id} ${level} always makes an answerable question`, () => {
        for (let i = 0; i < 400; i += 1) checkShape(game.make(level))
      })
    }
    it(`${game.id} questions survive the 錯題本 round trip`, () => {
      const list = addMissed([], { game: game.id, skill: emptyQuiz().skill, question: game.make('hard') })
      expect(parseMissed(JSON.parse(JSON.stringify(list)))).toEqual(JSON.parse(JSON.stringify(list)))
      expect(maxSkill(game.id)).toBe('hard')
    })
  }
})

describe('radicals', () => {
  it('lists each character under one radical only', () => {
    const chars = RADICALS.flatMap((r) => [...r.chars])
    expect(new Set(chars).size).toBe(chars.length)
  })

  it('never has two answers for one pair of parts', () => {
    const sums = COMPOUNDS.map((c) => [...c.parts].sort().join('+'))
    expect(new Set(sums).size).toBe(sums.length)
  })

  it('keeps every family answer among its choices', () => {
    for (const group of FAMILIES) {
      for (const item of group.items) expect(group.chars).toContain(item.char)
    }
  })

  it('does not mix 足 or 言 characters into a 口字旁 question', () => {
    const clash: string[] = RADICALS.filter((r) => r.part === '足' || r.part === '言').flatMap((r) => [...r.chars])
    for (let i = 0; i < 2000; i += 1) {
      const q = makeRadical('easy')
      if (q.expression === '口') expect(q.choices!.some((c) => clash.includes(c))).toBe(false)
    }
  })
})

describe('sounds', () => {
  it('splits jyutping', () => {
    expect(splitJyutping('ngau4')).toEqual({ onset: 'ng', rime: 'au', tone: '4' })
    expect(splitJyutping('jyu5')).toEqual({ onset: 'j', rime: 'yu', tone: '5' })
  })

  it('has exactly one matching choice', () => {
    for (const level of LEVELS) {
      for (let i = 0; i < 800; i += 1) {
        const q = makeSound(level)
        const part = q.prompt.includes('押韻') ? 'rime' : q.prompt.includes('開頭') ? 'onset' : 'tone'
        const want = splitJyutping(JYUTPING[q.expression!]!)[part]
        const hits = q.choices!.filter((c) => splitJyutping(JYUTPING[c]!)[part] === want)
        expect(hits).toEqual([q.answer])
      }
    }
  })
})

describe('sentences, memory and find', () => {
  it('accepts only re-orderings of the same tiles', () => {
    for (const item of Object.values(SENTENCES).flat()) {
      for (const order of item.accept ?? []) {
        expect([...order].sort()).toEqual([...item.tiles].sort())
      }
    }
  })

  it('has a sticker for every memory picture', () => {
    for (const item of MEMORY_ITEMS) expect(wordPictureSrc(item.id)).toBeTruthy()
  })

  it('answers with every matching cell in order', () => {
    expect(findAnswer(['未', '末', '未'], '未')).toBe('0,2')
    expect(LOOKALIKE_PAIRS.every((pair) => (pair.a as string) !== pair.b)).toBe(true)
  })
})
