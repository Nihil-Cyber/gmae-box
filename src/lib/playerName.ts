export const DEFAULT_PLAYER_NAME = '小朋友'
export const PLAYER_NAME_MAX = 10

export function sanitizePlayerName(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_PLAYER_NAME
  const trimmed = raw.replace(/\s+/g, ' ').trim()
  if (!trimmed) return DEFAULT_PLAYER_NAME
  return [...trimmed].slice(0, PLAYER_NAME_MAX).join('')
}
