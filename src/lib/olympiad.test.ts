import { describe, expect, it } from 'vitest'
import { makeOlympiad } from './olympiad'

describe('makeOlympiad', () => {
  it('puts the player name into some word problems', () => {
    const prompts = Array.from({ length: 80 }, () => makeOlympiad('easy', '小明').prompt)
    expect(prompts.some((text) => text.includes('小明'))).toBe(true)
    expect(prompts.every((text) => !text.includes('Wesley'))).toBe(true)
  })
})
