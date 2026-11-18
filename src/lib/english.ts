import type { Difficulty, Question } from '../types'
import { pick, shuffle } from './random'
import { contentLevel } from './skill'

type EnglishItem = {
  word: string
  meaning: string
  art: string
  level: 'easy' | 'medium' | 'hard'
}

export const ENGLISH_WORDS: EnglishItem[] = [
  { word: 'cat', meaning: '貓', art: 'cat', level: 'easy' },
  { word: 'dog', meaning: '狗', art: 'dog', level: 'easy' },
  { word: 'sun', meaning: '太陽', art: 'sun', level: 'easy' },
  { word: 'cow', meaning: '牛', art: 'cow', level: 'easy' },
  { word: 'car', meaning: '車', art: 'car', level: 'easy' },
  { word: 'pen', meaning: '筆', art: 'pen', level: 'easy' },
  { word: 'eye', meaning: '眼睛', art: 'eye', level: 'easy' },
  { word: 'sky', meaning: '天空', art: 'sky', level: 'easy' },
  { word: 'sea', meaning: '海', art: 'sea', level: 'easy' },
  { word: 'zoo', meaning: '動物園', art: 'zoo', level: 'easy' },
  { word: 'fish', meaning: '魚', art: 'fish', level: 'medium' },
  { word: 'bird', meaning: '雀仔', art: 'bird', level: 'medium' },
  { word: 'moon', meaning: '月亮', art: 'moon', level: 'medium' },
  { word: 'star', meaning: '星星', art: 'star', level: 'medium' },
  { word: 'book', meaning: '書', art: 'book', level: 'medium' },
  { word: 'ball', meaning: '波', art: 'ball', level: 'medium' },
  { word: 'tree', meaning: '樹', art: 'tree', level: 'medium' },
  { word: 'door', meaning: '門', art: 'door', level: 'medium' },
  { word: 'hand', meaning: '手', art: 'hand', level: 'medium' },
  { word: 'rain', meaning: '落雨', art: 'rain', level: 'medium' },
  { word: 'fire', meaning: '火', art: 'fire', level: 'medium' },
  { word: 'bike', meaning: '單車', art: 'bike', level: 'medium' },
  { word: 'apple', meaning: '蘋果', art: 'apple', level: 'hard' },
  { word: 'banana', meaning: '香蕉', art: 'banana', level: 'hard' },
  { word: 'flower', meaning: '花', art: 'flower', level: 'hard' },
  { word: 'horse', meaning: '馬', art: 'horse', level: 'hard' },
  { word: 'sheep', meaning: '羊', art: 'sheep', level: 'hard' },
  { word: 'house', meaning: '屋', art: 'house', level: 'hard' },
  { word: 'water', meaning: '水', art: 'water', level: 'hard' },
  { word: 'cloud', meaning: '雲', art: 'cloud', level: 'hard' },
  { word: 'school', meaning: '學校', art: 'school', level: 'hard' },
  { word: 'rainbow', meaning: '彩虹', art: 'rainbow', level: 'hard' },
  { word: 'chicken', meaning: '雞', art: 'chicken', level: 'hard' },
  { word: 'teacher', meaning: '老師', art: 'teacher', level: 'hard' },
]

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('')

function pool(difficulty: 'easy' | 'medium' | 'hard'): EnglishItem[] {
  if (difficulty === 'easy') return ENGLISH_WORDS.filter((w) => w.level === 'easy')
  if (difficulty === 'medium') return ENGLISH_WORDS.filter((w) => w.level !== 'hard')
  return ENGLISH_WORDS
}

function fourChoices(correct: string, extras: string[]): string[] {
  const unique = [...new Set([correct, ...extras.filter((x) => x !== correct)])]
  return shuffle(unique.slice(0, 4))
}

export function makeEnglish(level: Difficulty): Question {
  const difficulty = contentLevel(level)
  const set = pool(difficulty)
  const item = pick(set)
  const others = shuffle(set.filter((w) => w.word !== item.word)).slice(0, 3)
  const speak = { speak: item.word, speakLang: 'en-US' as const }

  if (difficulty === 'hard' && Math.random() < 0.4) {
    const hideAt = Math.floor(Math.random() * item.word.length)
    const missing = item.word[hideAt]!
    const shown = item.word
      .split('')
      .map((ch, i) => (i === hideAt ? '_' : ch))
      .join(' ')
    const extraLetters = shuffle(LETTERS.filter((ch) => ch !== missing)).slice(0, 3)
    return {
      prompt: `漏咗邊個字母？（${item.meaning}）`,
      picture: item.art,
      expression: shown,
      input: 'choice',
      choices: fourChoices(missing, extraLetters),
      answer: missing,
      ...speak,
    }
  }

  if (difficulty === 'easy' || Math.random() < 0.55) {
    return {
      prompt: '睇圖，邊個英文字先啱？',
      picture: item.art,
      input: 'choice',
      choices: fourChoices(item.word, others.map((w) => w.word)),
      answer: item.word,
      ...speak,
    }
  }

  return {
    prompt: '呢個英文字係咩意思？',
    expression: item.word,
    input: 'choice',
    choices: fourChoices(item.meaning, others.map((w) => w.meaning)),
    answer: item.meaning,
    ...speak,
  }
}
