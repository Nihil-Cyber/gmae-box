import { describe, expect, it } from 'vitest'
import { addMissed, missedKey, parseMissed, removeMissed } from './missed'
import type { Question } from '../types'

const q = (prompt: string, answer = 4): Question => ({
  prompt,
  expression: '2 + 2',
  answer,
  input: 'number',
})

describe('missed book', () => {
  it('dedupes the same question and keeps the newest first', () => {
    const first = addMissed([], { game: 'addsub', skill: 'easy', question: q('一題') })
    const next = addMissed(first, { game: 'addsub', skill: 'medium', question: q('一題') })
    expect(next).toHaveLength(1)
    expect(next[0]?.skill).toBe('medium')
    expect(missedKey('addsub', q('一題'))).toBe(missedKey('addsub', next[0]!.question))
  })

  it('removes a cleared item by id', () => {
    const list = addMissed([], { game: 'vocab', skill: 'easy', question: q('蘋果', '生果') })
    expect(removeMissed(list, list[0]!.id)).toEqual([])
  })

  it('drops broken stored rows', () => {
    expect(parseMissed([{ id: 1 }, { id: 'ok', game: 'addsub', skill: 'easy', question: q('加') }])).toHaveLength(1)
  })
})
