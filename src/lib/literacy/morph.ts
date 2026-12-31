import type { Difficulty, Question } from '../../types'
import { contentLevel } from '../skill'
import { pick, shuffle } from '../random'

export const WORD_BUILD = [
  { head: '火', tail: '車', clue: '喺路軌上面行' },
  { head: '雪', tail: '人', clue: '用雪堆成，有眼有鼻' },
  { head: '雨', tail: '傘', clue: '落雨嗰陣擔住' },
  { head: '書', tail: '包', clue: '返學用嚟裝書' },
  { head: '牙', tail: '刷', clue: '早晚用嚟刷牙' },
  { head: '眼', tail: '鏡', clue: '戴住會睇得清楚啲' },
  { head: '校', tail: '服', clue: '返學着嘅衫' },
  { head: '月', tail: '餅', clue: '中秋節食' },
  { head: '電', tail: '話', clue: '用嚟同遠處嘅人傾偈' },
  { head: '飛', tail: '機', clue: '載人飛上天' },
  { head: '生', tail: '日', clue: '每年慶祝自己出世' },
  { head: '沙', tail: '灘', clue: '海邊有好多沙嘅地方' },
  { head: '手', tail: '套', clue: '凍嗰陣戴喺手度' },
  { head: '花', tail: '園', clue: '種滿花嘅地方' },
] as const

export const ODD_MEANING = [
  { char: '花', same: ['花園', '花瓶', '鮮花'], odd: '花費', why: '「花費」係用錢，唔係植物嘅花' },
  { char: '日', same: ['生日', '假日', '節日'], odd: '日出', why: '「日出」嘅日係太陽，其他係日子' },
  { char: '月', same: ['月亮', '月光', '月球'], odd: '月曆', why: '「月曆」嘅月係月份，其他係天上嘅月亮' },
  { char: '口', same: ['口水', '口罩', '開口'], odd: '門口', why: '「門口」係出入嘅地方，其他係嘴巴' },
  { char: '手', same: ['手指', '手套', '洗手'], odd: '歌手', why: '「歌手」嘅手係指人，其他係身體嘅手' },
  { char: '頭', same: ['頭髮', '頭痛', '搖頭'], odd: '石頭', why: '「石頭」冇頭部嘅意思' },
  { char: '水', same: ['喝水', '水杯', '開水'], odd: '薪水', why: '「薪水」係返工得到嘅錢' },
  { char: '生', same: ['學生', '醫生', '先生'], odd: '生日', why: '「生日」嘅生係出世，其他係指人' },
  { char: '家', same: ['作家', '畫家', '科學家'], odd: '回家', why: '「回家」嘅家係屋企，其他係指人' },
  { char: '快', same: ['快車', '快跑', '飛快'], odd: '快樂', why: '「快樂」係開心，其他係速度快' },
  { char: '白', same: ['白色', '白紙', '雪白'], odd: '明白', why: '「明白」係清楚知道，其他係顏色' },
  { char: '東', same: ['東面', '東邊', '東方'], odd: '東西', why: '「東西」係物件，其他係方向' },
] as const

export const REVERSED = [
  { clue: '甜甜嘅，可以食', word: '蜂蜜', flip: '蜜蜂' },
  { clue: '會飛，會採花蜜', word: '蜜蜂', flip: '蜂蜜' },
  { clue: '白色，可以飲', word: '牛奶', flip: '奶牛' },
  { clue: '一種動物，會產奶', word: '奶牛', flip: '牛奶' },
  { clue: '好似雪咁白嘅顏色', word: '雪白', flip: '白雪' },
  { clue: '冬天由天上落嚟', word: '白雪', flip: '雪白' },
  { clue: '行去高一層', word: '上樓', flip: '樓上' },
  { clue: '高一層嘅地方', word: '樓上', flip: '上樓' },
] as const

const MATERIALS = ['木', '石', '紙', '冰', '布', '雪'] as const
const OBJECTS = ['橋', '船', '屋', '杯', '帽', '車'] as const

function build(): Question {
  const item = pick(WORD_BUILD)
  const others = shuffle(WORD_BUILD.filter((w) => w !== item)).slice(0, 3)
  return {
    prompt: `砌一個詞：${item.clue}。`,
    expression: `${item.head}□`,
    input: 'choice',
    choices: shuffle([item.tail, ...others.map((w) => w.tail)]),
    answer: item.tail,
    speak: `${item.clue}。`,
    explain: `「${item.head}」加「${item.tail}」＝「${item.head}${item.tail}」。`,
  }
}

function odd(): Question {
  const item = pick(ODD_MEANING)
  return {
    prompt: `邊個詞嘅「${item.char}」意思同其他唔同？`,
    expression: item.char,
    input: 'choice',
    choices: shuffle([item.odd, ...item.same]),
    answer: item.odd,
    speak: `邊個詞嘅${item.char}，意思同其他唔同？${[...item.same, item.odd].sort().join('，')}`,
    explain: `${item.why}。`,
  }
}

function invent(): Question {
  const m = pick(MATERIALS)
  const o = pick(OBJECTS)
  const answer = `用${m}整嘅${o}`
  return {
    prompt: `估新詞：「${m}${o}」應該係咩？`,
    expression: `${m}${o}`,
    input: 'choice',
    choices: shuffle([answer, `用${o}整嘅${m}`, `放喺${o}上面嘅${m}`, `似${o}嘅${m}`]),
    answer,
    speak: `估新詞。${m}${o}，應該係咩？`,
    explain: `中文詞語多數係後面嗰個字話你知係咩嘢：「${m}${o}」係一種${o}。`,
  }
}

function reversed(): Question {
  const item = pick(REVERSED)
  const other = pick(REVERSED.filter((r) => r.word !== item.word && r.word !== item.flip))
  return {
    prompt: `${item.clue}。係邊個詞？`,
    input: 'choice',
    choices: shuffle([item.word, item.flip, other.word, other.flip]),
    answer: item.word,
    speak: `${item.clue}。係邊個詞？`,
    explain: `「${item.word}」同「${item.flip}」字一樣，次序唔同，意思就唔同。`,
  }
}

export function makeMorph(difficulty: Difficulty): Question {
  const level = contentLevel(difficulty)
  if (level === 'easy') return build()
  if (level === 'medium') return pick([odd, odd, build])()
  return pick([invent, reversed, odd])()
}
