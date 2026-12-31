import type { QuizGameId, QuizStat, Stats } from '../types'
import { emptyGarden, emptyQuiz, emptySmartSudoku } from '../types'
import { tickGarden } from './garden'
import { parseMissed } from './missed'
import { DEFAULT_PLAYER_NAME, sanitizePlayerName } from './playerName'
import { clampSkill, isSkill } from './skill'

const KEY = 'gmae-box-progress-v1'
const LEGACY_KEY = 'wesley-math-progress-v1'

export const emptyStats = (): Stats => ({
  stars: 0,
  muted: false,
  playerName: DEFAULT_PLAYER_NAME,
  addsub: emptyQuiz(),
  muldiv: emptyQuiz(),
  olympiad: emptyQuiz(),
  k3math: emptyQuiz(),
  readchar: emptyQuiz(),
  vocab: emptyQuiz(),
  english: emptyQuiz(),
  shapes: emptyQuiz(),
  radical: emptyQuiz(),
  morph: emptyQuiz(),
  sound: emptyQuiz(),
  sentence: emptyQuiz(),
  find: emptyQuiz(),
  memory: emptyQuiz(),
  writing: { chars: 0 },
  readingAid: false,
  sudoku: { wins: 0 },
  tents: { wins: 0 },
  smartSudoku: emptySmartSudoku(),
  garden: emptyGarden(),
  missed: [],
})

function mergeQuiz(game: QuizGameId, base: QuizStat, extra?: Partial<QuizStat>): QuizStat {
  const skill = clampSkill(game, isSkill(extra?.skill) ? extra.skill : base.skill)
  return { ...base, ...extra, skill }
}

export function loadStats(): Stats {
  try {
    const fromNew = localStorage.getItem(KEY)
    const raw = fromNew ?? localStorage.getItem(LEGACY_KEY)
    if (!raw) return emptyStats()
    const parsed = JSON.parse(raw) as Partial<Stats>
    const base = emptyStats()
    const next: Stats = {
      ...base,
      ...parsed,
      // 舊版連撳餵零食會令星星變負數，讀取時順手救返。
      stars: Math.max(0, Number(parsed.stars) || 0),
      playerName: sanitizePlayerName(parsed.playerName),
      addsub: mergeQuiz('addsub', base.addsub, parsed.addsub),
      muldiv: mergeQuiz('muldiv', base.muldiv, parsed.muldiv),
      olympiad: mergeQuiz('olympiad', base.olympiad, parsed.olympiad),
      k3math: mergeQuiz('k3math', base.k3math, parsed.k3math),
      readchar: mergeQuiz('readchar', base.readchar, parsed.readchar),
      vocab: mergeQuiz('vocab', base.vocab, parsed.vocab),
      english: mergeQuiz('english', base.english, parsed.english),
      shapes: mergeQuiz('shapes', base.shapes, parsed.shapes),
      radical: mergeQuiz('radical', base.radical, parsed.radical),
      morph: mergeQuiz('morph', base.morph, parsed.morph),
      sound: mergeQuiz('sound', base.sound, parsed.sound),
      sentence: mergeQuiz('sentence', base.sentence, parsed.sentence),
      find: mergeQuiz('find', base.find, parsed.find),
      memory: mergeQuiz('memory', base.memory, parsed.memory),
      writing: { chars: parsed.writing?.chars ?? 0 },
      readingAid: parsed.readingAid === true,
      sudoku: { ...base.sudoku, ...parsed.sudoku },
      tents: { wins: parsed.tents?.wins ?? base.tents.wins },
      smartSudoku: { ...base.smartSudoku, ...parsed.smartSudoku },
      garden: tickGarden({ ...base.garden, ...parsed.garden }),
      missed: parseMissed(parsed.missed),
    }
    saveStats(next)
    return next
  } catch {
    return emptyStats()
  }
}

export function saveStats(stats: Stats): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats))
  } catch (error) {
    // 儲存滿咗或者被封鎖：今次進度留喺記憶體，照樣玩得。
    console.warn('進度未能儲存', error)
  }
}
