import type { Difficulty, Question } from '../../types'
import { contentLevel } from '../skill'
import { randInt, shuffle } from '../random'
import { ORDER_JOIN } from './sentence'

export const MEMORY_ITEMS = [
  { id: 'cat', name: '貓' },
  { id: 'dog', name: '狗' },
  { id: 'fish', name: '魚' },
  { id: 'bird', name: '鳥' },
  { id: 'sun', name: '太陽' },
  { id: 'moon', name: '月亮' },
  { id: 'star', name: '星星' },
  { id: 'apple', name: '蘋果' },
  { id: 'banana', name: '香蕉' },
  { id: 'car', name: '車' },
  { id: 'bike', name: '單車' },
  { id: 'tree', name: '樹' },
  { id: 'flower', name: '花' },
  { id: 'book', name: '書' },
  { id: 'ball', name: '球' },
  { id: 'house', name: '屋' },
] as const

export function makeMemory(difficulty: Difficulty): Question {
  const level = contentLevel(difficulty)
  const backwards = level === 'hard' && Math.random() < 0.5
  const count = level === 'easy' ? 3 : level === 'medium' ? 4 : backwards ? 4 : 5
  const extra = level === 'easy' ? 0 : level === 'medium' ? 1 : randInt(1, 2)
  const drawn = shuffle(MEMORY_ITEMS).slice(0, count + extra)
  const shown = drawn.slice(0, count)
  const order = backwards ? [...shown].reverse() : shown
  return {
    prompt: backwards ? '由最後一幅開始，倒轉排返出嚟。' : '跟住頭先嘅次序排返出嚟。',
    input: 'order',
    preview: shown.map((item) => ({ id: item.id, text: item.name, picture: item.id })),
    tiles: shuffle(drawn).map((item) => ({ id: item.id, text: item.name, picture: item.id })),
    answer: order.map((item) => item.id).join(ORDER_JOIN),
    answerText: order.map((item) => item.name).join('、'),
    explain: `次序係：${order.map((item) => item.name).join('、')}。細細聲讀住名，會易記啲。`,
  }
}
