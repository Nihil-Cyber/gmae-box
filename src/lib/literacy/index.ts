import type { IconKind } from '../../components/IconSprite'
import type { Difficulty, LiteracyGameId, Question, Tone } from '../../types'
import { makeFind } from './find'
import { makeMemory } from './memory'
import { makeMorph } from './morph'
import { makeRadical } from './radical'
import { makeSentence } from './sentence'
import { makeSound } from './sound'

export type LiteracyGame = {
  id: LiteracyGameId
  title: string
  icon: IconKind
  tone: Tone
  desc: string
  hints: Record<Difficulty, string>
  make: (difficulty: Difficulty) => Question
}

function hints(easy: string, medium: string, hard: string): Record<Difficulty, string> {
  return { easy, medium, hard, expert: hard }
}

export const LITERACY_GAMES: LiteracyGame[] = [
  {
    id: 'radical',
    title: '部件拆字',
    icon: 'lit-radical',
    tone: 'mint',
    desc: '認部首、砌部件，睇字形估意思',
    hints: hints('認部首，搵出有呢個部首嘅字', '兩個部件砌成一個字', '好似樣嘅字，靠部首分辨'),
    make: makeRadical,
  },
  {
    id: 'morph',
    title: '詞語積木',
    icon: 'lit-morph',
    tone: 'amber',
    desc: '明白字點樣組成詞，一字多義',
    hints: hints('砌一個啱意思嘅詞', '搵出意思唔同嗰個', '估新詞，分清前後次序'),
    make: makeMorph,
  },
  {
    id: 'sound',
    title: '粵音小耳朵',
    icon: 'lit-sound',
    tone: 'sky',
    desc: '聽押韻、開頭音同聲調',
    hints: hints('搵押韻嘅字', '搵開頭音一樣嘅字', '搵聲調一樣嘅字'),
    make: makeSound,
  },
  {
    id: 'sentence',
    title: '句子排隊',
    icon: 'lit-sentence',
    tone: 'coral',
    desc: '將詞語排成通順嘅句子',
    hints: hints('三個詞語排一句', '四個詞語排一句', '五個詞語，有連接詞'),
    make: makeSentence,
  },
  {
    id: 'find',
    title: '搵字小偵探',
    icon: 'lit-find',
    tone: 'teal',
    desc: '專心睇，分辨好似樣嘅字',
    hints: hints('喺九個字入面搵', '兩個好似樣嘅字，睇清楚筆畫', '二十格，慢慢逐行睇'),
    make: makeFind,
  },
  {
    id: 'memory',
    title: '記憶排排坐',
    icon: 'lit-memory',
    tone: 'grape',
    desc: '記住圖畫次序，再排返出嚟',
    hints: hints('記三幅圖', '記四幅圖，有一幅係多出嚟', '記多啲，有時要倒轉排'),
    make: makeMemory,
  },
]

export function literacyGame(id: string): LiteracyGame | undefined {
  return LITERACY_GAMES.find((game) => game.id === id)
}
