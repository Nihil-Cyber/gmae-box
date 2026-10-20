import { describe, expect, it } from 'vitest'
import { DEFAULT_PLAYER_NAME, sanitizePlayerName } from './playerName'

describe('sanitizePlayerName', () => {
  it('keeps 小朋友 as the default', () => {
    expect(DEFAULT_PLAYER_NAME).toBe('小朋友')
    expect(sanitizePlayerName('')).toBe('小朋友')
    expect(sanitizePlayerName('   ')).toBe('小朋友')
    expect(sanitizePlayerName(null)).toBe('小朋友')
  })

  it('trims and caps the name', () => {
    expect(sanitizePlayerName('  小明  ')).toBe('小明')
    expect(sanitizePlayerName('ABCDEFGHIJKL')).toBe('ABCDEFGHIJ')
  })
})
