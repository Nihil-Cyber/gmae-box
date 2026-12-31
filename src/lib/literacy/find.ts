import type { Difficulty, Question } from '../../types'
import { contentLevel } from '../skill'
import { pick, randInt, shuffle } from '../random'

export const LOOKALIKE_PAIRS = [
  { a: '未', b: '末', tip: '「未」上面一橫短啲，「末」上面一橫長啲' },
  { a: '土', b: '士', tip: '「土」下面一橫長啲，「士」下面一橫短啲' },
  { a: '日', b: '目', tip: '「日」入面一橫，「目」入面兩橫' },
  { a: '大', b: '太', tip: '「太」下面多一點' },
  { a: '人', b: '入', tip: '「人」由左邊撇開始高啲，「入」右邊捺高啲' },
  { a: '已', b: '己', tip: '「已」半開口，「己」全開口' },
  { a: '午', b: '牛', tip: '「牛」嘅直畫出頭，「午」唔出頭' },
  { a: '刀', b: '力', tip: '「力」嘅撇出頭，「刀」唔出頭' },
  { a: '王', b: '玉', tip: '「玉」多一點' },
  { a: '白', b: '自', tip: '「白」入面一橫，「自」入面兩橫' },
  { a: '木', b: '本', tip: '「本」下面多一短橫' },
  { a: '鳥', b: '烏', tip: '「鳥」入面多一橫，好似有眼' },
  { a: '問', b: '間', tip: '「問」入面係口，「間」入面係日' },
] as const

const PLAIN = ['花', '魚', '雨', '車', '書', '家', '狗', '樹', '星', '飯'] as const

/** 答案係啱嗰啲格嘅位置，由細到大用逗號分隔。 */
export function findAnswer(cells: readonly string[], target: string): string {
  return cells.flatMap((cell, i) => (cell === target ? [i] : [])).join(',')
}

export function makeFind(difficulty: Difficulty): Question {
  const level = contentLevel(difficulty)
  const size = level === 'easy' ? 9 : level === 'medium' ? 12 : 20
  const hits = level === 'easy' ? 3 : level === 'medium' ? randInt(3, 4) : randInt(4, 6)
  let target: string
  let tip: string
  let fillers: string[]
  if (level === 'easy') {
    const [first, ...rest] = shuffle(PLAIN)
    target = first!
    tip = '由左至右，一行一行咁睇，就唔會漏。'
    fillers = rest.slice(0, 3)
  } else {
    const pair = pick(LOOKALIKE_PAIRS)
    const flip = Math.random() < 0.5
    target = flip ? pair.b : pair.a
    tip = `${pair.tip}。`
    fillers = [flip ? pair.a : pair.b]
  }
  const cells = shuffle([
    ...Array.from({ length: hits }, () => target),
    ...Array.from({ length: size - hits }, (_, i) => fillers[i % fillers.length]!),
  ])
  return {
    prompt: `搵出全部「${target}」，一共 ${hits} 個。`,
    input: 'find',
    grid: cells,
    answer: findAnswer(cells, target),
    answerText: `圈住咗嘅 ${hits} 個「${target}」`,
    speak: `搵出全部「${target}」，一共 ${hits} 個。`,
    explain: tip,
  }
}
