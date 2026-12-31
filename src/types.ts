import type { K3Art, K3Figure } from './lib/k3/figure'

export type BasicDifficulty = 'easy' | 'medium' | 'hard'
export type Difficulty = BasicDifficulty | 'expert'
export type LiteracyGameId = 'radical' | 'morph' | 'sound' | 'sentence' | 'find' | 'memory'
export type QuizGameId =
  | LiteracyGameId
  | 'addsub'
  | 'muldiv'
  | 'olympiad'
  | 'k3math'
  | 'readchar'
  | 'vocab'
  | 'english'
  | 'shapes'
export type GameId = QuizGameId | 'sudoku' | 'smartSudoku' | 'tents'
export type Screen = 'home' | GameId | 'garden' | 'skill' | 'review' | 'literacy' | 'write'
export type Tone = 'mint' | 'coral' | 'grape' | 'sky' | 'rose' | 'amber' | 'peach' | 'teal'

export type ShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'diamond'
  | 'star'
  | 'heart'
  | 'hexagon'
  | 'pentagon'
  | 'plus'
  | 'oval'
  | 'crescent'
  | 'arrow'
  | 'trap'
  | 'ring'

export type ShapeFigure = {
  kind: ShapeKind
  color: string
  rotation: number
}

export type ColumnOp = '+' | '-' | '×' | '÷'

export type ColumnProblem = {
  a: number
  b: number
  op: ColumnOp
}

export type OrderTile = {
  id: string
  text: string
  picture?: string
}

export type Question = {
  prompt: string
  expression?: string
  picture?: string
  figures?: [ShapeFigure, ShapeFigure]
  column?: ColumnProblem
  answer: number | string
  input: 'number' | 'compare' | 'choice' | 'same' | 'order' | 'find'
  /** order：可以揀嘅詞卡／圖卡；答案係 id 用「|」連埋。 */
  tiles?: OrderTile[]
  /** order：開始前俾小朋友先記住嘅次序。 */
  preview?: OrderTile[]
  /** order：其他一樣通順嘅次序。 */
  accept?: string[]
  /** find：成個字格。 */
  grid?: string[]
  /** 畀人睇嘅答案，原本答案係代號時用。 */
  answerText?: string
  /** 答完先顯示嘅講解；有講解就等小朋友自己撳下一題。 */
  explain?: string
  /** 每個選項旁邊加讀音掣。 */
  choiceSpeak?: boolean
  choices?: string[]
  /** 選項用圖畫代替字；key 係選項。 */
  choiceArt?: Record<string, K3Art>
  /** 選項兩個一行。 */
  twoCol?: boolean
  /** K3 數學嘅題目大圖。 */
  k3?: K3Figure
  speak?: string
  speakLang?: 'zh-HK' | 'en-US'
}

export type QuizStat = {
  rounds: number
  firstTry: number
  questions: number
  skill: Difficulty
}

export type GardenSpot = {
  x: number
  y: number
}

export type GardenState = {
  ownedPets: string[]
  ownedDecor: string[]
  placedDecor: string[]
  placedPets: string[]
  petSpots: Record<string, GardenSpot>
  decorSpots: Record<string, GardenSpot>
  activePet: string | null
  petSlots: number
  yardLevel: number
  hunger: number
  happiness: number
  clean: number
  ownedHats: string[]
  /** 邊隻寵物戴緊邊頂帽。 */
  petHats: Record<string, string>
  ownedScenes: string[]
  scene: string
  /** 上次收每日禮物嘅日子（YYYY-MM-DD）。 */
  lastGift: string | null
  lastTick: number
}

export type MissedQuestion = {
  id: string
  game: QuizGameId
  skill: Difficulty
  question: Question
}

export type Stats = {
  stars: number
  muted: boolean
  playerName: string
  addsub: QuizStat
  muldiv: QuizStat
  olympiad: QuizStat
  k3math: QuizStat
  readchar: QuizStat
  vocab: QuizStat
  english: QuizStat
  shapes: QuizStat
  radical: QuizStat
  morph: QuizStat
  sound: QuizStat
  sentence: QuizStat
  find: QuizStat
  memory: QuizStat
  writing: { chars: number }
  readingAid: boolean
  sudoku: { wins: number }
  tents: { wins: number }
  smartSudoku: SmartSudokuProgress
  garden: GardenState
  missed: MissedQuestion[]
}

export type SmartSudokuProgress = {
  completed: number
  easy: number
  medium: number
  hard: number
  streak: number
  lastWinDay: string | null
  bestTime: number | null
  hintsUsed: number
}

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: '初級',
  medium: '中級',
  hard: '高級',
  expert: '直式',
}

export const SKILL_ORDER: Difficulty[] = ['easy', 'medium', 'hard', 'expert']

export function emptyQuiz(): QuizStat {
  return { rounds: 0, firstTry: 0, questions: 0, skill: 'easy' }
}

export function emptySmartSudoku(): SmartSudokuProgress {
  return {
    completed: 0,
    easy: 0,
    medium: 0,
    hard: 0,
    streak: 0,
    lastWinDay: null,
    bestTime: null,
    hintsUsed: 0,
  }
}

export function emptyGarden(): GardenState {
  return {
    ownedPets: [],
    ownedDecor: [],
    placedDecor: [],
    placedPets: [],
    petSpots: {},
    decorSpots: {},
    activePet: null,
    petSlots: 2,
    yardLevel: 0,
    hunger: 80,
    happiness: 80,
    clean: 80,
    ownedHats: [],
    petHats: {},
    ownedScenes: ['day'],
    scene: 'day',
    lastGift: null,
    lastTick: Date.now(),
  }
}
