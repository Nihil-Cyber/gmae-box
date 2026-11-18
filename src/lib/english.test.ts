import { readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { ENGLISH_WORDS, makeEnglish } from './english'

const artDir = join(dirname(fileURLToPath(import.meta.url)), '../assets/words')

describe('english word recognition', () => {
  it('has a sticker picture for every word', () => {
    const files = new Set(readdirSync(artDir))
    for (const item of ENGLISH_WORDS) {
      expect(files.has(`${item.art}.svg`), `missing ${item.art}.svg`).toBe(true)
    }
  })

  it('easy uses short words and always shows a picture', () => {
    for (let i = 0; i < 40; i += 1) {
      const q = makeEnglish('easy')
      expect(q.picture).toBeTruthy()
      expect(String(q.answer).length).toBeLessThanOrEqual(3)
      expect(q.choices).toContain(q.answer)
      expect(q.choices).toHaveLength(4)
      expect(q.speakLang).toBe('en-US')
    }
  })

  it('hard can ask for a missing letter', () => {
    const qs = Array.from({ length: 80 }, () => makeEnglish('hard'))
    const letters = qs.filter((q) => q.expression?.includes('_'))
    expect(letters.length).toBeGreaterThan(0)
    for (const q of letters) {
      expect(String(q.answer)).toMatch(/^[a-z]$/)
      expect(q.choices).toContain(q.answer)
    }
  })
})
