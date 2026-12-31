import { expect, it } from 'vitest'
import { PET_NAMES } from '../games/garden/PetSprite'
import { GAME_BUDDY } from './buddies'
import { makeEnglish } from './english'
import { makeReadChar, makeVocab } from './words'

it('never puts a word-game buddy next to a question about that animal', () => {
  const makers = { readchar: makeReadChar, vocab: makeVocab, english: makeEnglish }
  for (const [game, make] of Object.entries(makers)) {
    const { pet } = GAME_BUDDY[game as keyof typeof makers]
    const names = [pet, PET_NAMES[pet], PET_NAMES[pet].replace(/[小仔]/g, '')]
    for (const level of ['easy', 'medium', 'hard'] as const) {
      for (let i = 0; i < 300; i += 1) {
        const text = JSON.stringify(make(level))
        for (const name of names) expect(text).not.toContain(name)
      }
    }
  }
})
