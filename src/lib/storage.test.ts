import { afterEach, describe, expect, it, vi } from 'vitest'
import { emptyStats, loadStats, saveStats } from './storage'

function stubStorage(saved: string | null, setItem: () => void = () => undefined) {
  vi.stubGlobal('localStorage', { getItem: () => saved, setItem })
}

const full = () => {
  throw new Error('QuotaExceededError')
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('storage', () => {
  it('does not throw when the browser refuses to save', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    stubStorage(null, full)
    expect(() => saveStats(emptyStats())).not.toThrow()
  })

  it('keeps existing progress when it can read but not write', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    stubStorage(JSON.stringify({ ...emptyStats(), stars: 12 }), full)
    expect(loadStats().stars).toBe(12)
  })

  it('repairs a negative star balance', () => {
    stubStorage(JSON.stringify({ ...emptyStats(), stars: -2 }))
    expect(loadStats().stars).toBe(0)
  })
})
