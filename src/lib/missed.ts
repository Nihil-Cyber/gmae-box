import type { Difficulty, MissedQuestion, Question, QuizGameId } from '../types'
import { QUIZ_TITLES } from './skill'

export const MAX_MISSED = 30
export type MissedItem = MissedQuestion

const GAMES = Object.keys(QUIZ_TITLES) as QuizGameId[]
const SKILLS: Difficulty[] = ['easy', 'medium', 'hard', 'expert']
const INPUTS = ['number', 'compare', 'choice', 'same', 'order', 'find'] as const

export function missedKey(game: QuizGameId, question: Question): string {
  // K3 題目好多時題目字句一樣，淨係幅圖唔同。
  const figure = question.k3 ? JSON.stringify(question.k3) : ''
  return [game, question.prompt, question.expression ?? '', String(question.answer), figure].join('\u0001')
}

export function addMissed(
  list: MissedItem[],
  item: { game: QuizGameId; skill: Difficulty; question: Question },
): MissedItem[] {
  const key = missedKey(item.game, item.question)
  const without = list.filter((row) => missedKey(row.game, row.question) !== key)
  return [
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      game: item.game,
      skill: item.skill,
      question: item.question,
    },
    ...without,
  ].slice(0, MAX_MISSED)
}

export function removeMissed(list: MissedItem[], id: string): MissedItem[] {
  return list.filter((row) => row.id !== id)
}

function isQuestion(value: unknown): value is Question {
  if (!value || typeof value !== 'object') return false
  const q = value as Question
  return (
    typeof q.prompt === 'string' &&
    (typeof q.answer === 'number' || typeof q.answer === 'string') &&
    INPUTS.includes(q.input as (typeof INPUTS)[number]) &&
    (q.input !== 'order' || Array.isArray(q.tiles)) &&
    (q.input !== 'find' || Array.isArray(q.grid))
  )
}

export function isMissedItem(value: unknown): value is MissedItem {
  if (!value || typeof value !== 'object') return false
  const item = value as MissedItem
  return (
    typeof item.id === 'string' &&
    GAMES.includes(item.game) &&
    SKILLS.includes(item.skill) &&
    isQuestion(item.question)
  )
}

export function parseMissed(raw: unknown): MissedItem[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isMissedItem).slice(0, MAX_MISSED)
}
