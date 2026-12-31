import type { Difficulty, Question } from '../../types'
import { contentLevel } from '../skill'
import { pick, shuffle } from '../random'

/** 粵拼。只收日常常用、冇爭議讀音嘅字。 */
export const JYUTPING: Record<string, string> = {
  花: 'faa1', 馬: 'maa5', 茶: 'caa4', 瓜: 'gwaa1', 家: 'gaa1', 爸: 'baa1', 沙: 'saa1', 蝦: 'haa1',
  牛: 'ngau4', 狗: 'gau2', 手: 'sau2', 頭: 'tau4', 走: 'zau2', 球: 'kau4',
  星: 'sing1', 冰: 'bing1', 明: 'ming4',
  山: 'saan1', 飯: 'faan6', 班: 'baan1', 慢: 'maan6',
  海: 'hoi2', 菜: 'coi3',
  魚: 'jyu4', 雨: 'jyu5', 書: 'syu1', 樹: 'syu6', 豬: 'zyu1',
  刀: 'dou1', 路: 'lou6', 草: 'cou2', 布: 'bou3', 好: 'hou2', 高: 'gou1', 兔: 'tou3', 早: 'zou2',
  羊: 'joeng4', 香: 'hoeng1', 窗: 'coeng1',
  天: 'tin1', 田: 'tin4', 電: 'din6', 錢: 'cin4', 年: 'nin4',
  火: 'fo2', 波: 'bo1', 多: 'do1',
  大: 'daai6', 太: 'taai3', 鞋: 'haai4', 街: 'gaai1', 買: 'maai5',
  風: 'fung1', 東: 'dung1', 紅: 'hung4', 蟲: 'cung4',
  金: 'gam1', 心: 'sam1',
}

export function splitJyutping(jp: string): { onset: string; rime: string; tone: string } {
  const m = /^(ng|gw|kw|[bpmfdtnlgkhzcsjw])?(.+)(\d)$/.exec(jp)!
  return { onset: m[1] ?? '', rime: m[2]!, tone: m[3]! }
}

const CHARS = Object.keys(JYUTPING)
/** 避開懶音容易混淆嘅 n/l、ng、gw/g。 */
const CLEAR_ONSETS = new Set(['b', 'm', 'f', 'd', 't', 'h', 'z', 'c', 's'])
/** 口語會變調，唔拎嚟考聲調。 */
const TONE_SKIP = new Set(['魚', '錢'])
/** 第 2／5、3／6 聲好多人分唔開，唔放喺同一題。 */
const TONE_NEAR: Record<string, string> = { '2': '5', '5': '2', '3': '6', '6': '3' }

type Part = 'onset' | 'rime' | 'tone'

const of = (char: string) => splitJyutping(JYUTPING[char]!)

function usable(char: string, part: Part): boolean {
  if (part === 'onset') return CLEAR_ONSETS.has(of(char).onset)
  if (part === 'tone') return !TONE_SKIP.has(char)
  return true
}

function matches(target: string, part: Part): string[] {
  return CHARS.filter(
    (c) =>
      c !== target &&
      usable(c, part) &&
      JYUTPING[c] !== JYUTPING[target] &&
      of(c)[part] === of(target)[part],
  )
}

function soundQuestion(part: Part): Question {
  const target = pick(CHARS.filter((c) => usable(c, part) && matches(c, part).length > 0))
  const answer = pick(matches(target, part))
  const value = of(target)[part]
  const others = shuffle(
    CHARS.filter((c) => {
      if (c === target || !usable(c, part) || of(c)[part] === value) return false
      return part !== 'tone' || of(c).tone !== TONE_NEAR[value]
    }),
  ).slice(0, 3)
  const ask =
    part === 'rime'
      ? `邊個字同「${target}」押韻？`
      : part === 'onset'
        ? `邊個字嘅開頭音同「${target}」一樣？`
        : `邊個字嘅聲調同「${target}」一樣？`
  const pair = `「${target}」${JYUTPING[target]}、「${answer}」${JYUTPING[answer]}`
  const why =
    part === 'rime'
      ? `尾音都係 ${value}`
      : part === 'onset'
        ? `開頭都係 ${value}`
        : `都係第 ${value} 聲`
  return {
    prompt: ask,
    expression: target,
    input: 'choice',
    choices: shuffle([answer, ...others]),
    choiceSpeak: true,
    answer,
    speak: ask,
    explain: `${pair}，${why}。`,
  }
}

export function makeSound(difficulty: Difficulty): Question {
  const level = contentLevel(difficulty)
  if (level === 'easy') return soundQuestion('rime')
  if (level === 'medium') return soundQuestion(pick(['onset', 'onset', 'rime'] as const))
  return soundQuestion(pick(['tone', 'tone', 'onset'] as const))
}
