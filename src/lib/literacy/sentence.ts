import type { Difficulty, Question } from '../../types'
import { contentLevel } from '../skill'
import { pick, shuffle } from '../random'

export const ORDER_JOIN = '|'

type Sentence = { tiles: readonly string[]; accept?: readonly (readonly string[])[] }

/** 書面語句子。有多過一個通順次序嘅，全部寫喺 accept。 */
export const SENTENCES: Record<'easy' | 'medium' | 'hard', readonly Sentence[]> = {
  easy: [
    { tiles: ['我', '喜歡', '畫畫'] },
    { tiles: ['弟弟', '正在', '睡覺'] },
    { tiles: ['媽媽', '煮', '晚飯'] },
    { tiles: ['妹妹', '吃', '蘋果'] },
    { tiles: ['爸爸', '看', '報紙'] },
    { tiles: ['姐姐', '唱', '歌'] },
    { tiles: ['我們', '去', '公園'] },
    { tiles: ['老師', '寫', '字'] },
    { tiles: ['小狗', '喝', '水'] },
    { tiles: ['哥哥', '踢', '足球'] },
  ],
  medium: [
    { tiles: ['哥哥', '在', '操場', '踢足球'] },
    { tiles: ['妹妹', '把', '玩具', '收好'] },
    { tiles: ['太陽', '從', '東方', '升起'] },
    { tiles: ['我', '用', '鉛筆', '寫字'] },
    { tiles: ['爺爺', '坐', '巴士', '去公園'] },
    { tiles: ['媽媽', '到', '超級市場', '買水果'] },
    { tiles: ['小朋友', '安靜地', '走進', '課室'] },
    { tiles: ['蛋糕', '被', '弟弟', '吃光了'] },
    { tiles: ['我', '想', '喝', '一杯水'] },
    {
      tiles: ['今天', '我', '很', '開心'],
      accept: [['我', '今天', '很', '開心']],
    },
  ],
  hard: [
    { tiles: ['姐姐', '把', '洗好的', '衣服', '摺整齊'] },
    {
      tiles: ['因為', '下雨', '所以', '我們', '留在家裏'],
      accept: [['我們', '因為', '下雨', '所以', '留在家裏']],
    },
    {
      tiles: ['圖書館裏', '有', '很多', '有趣的', '故事書'],
      accept: [['有趣的', '故事書', '圖書館裏', '有', '很多']],
    },
    {
      tiles: ['消防員', '很快地', '把', '大火', '撲滅了'],
      accept: [['消防員', '把', '大火', '很快地', '撲滅了']],
    },
    {
      tiles: ['小狗', '乖乖地', '坐在', '門口', '等主人'],
      accept: [['小狗', '坐在', '門口', '乖乖地', '等主人']],
    },
    {
      tiles: ['雖然', '他', '很累', '但是', '沒有放棄'],
      accept: [
        ['雖然', '很累', '但是', '他', '沒有放棄'],
        ['他', '雖然', '很累', '但是', '沒有放棄'],
      ],
    },
    {
      tiles: ['弟弟', '不小心', '把', '杯子', '打破了'],
      accept: [['弟弟', '把', '杯子', '不小心', '打破了']],
    },
    {
      tiles: ['如果', '下雨', '我們', '就', '留在家裏'],
      accept: [['我們', '如果', '下雨', '就', '留在家裏']],
    },
  ],
}

export function makeSentence(difficulty: Difficulty): Question {
  const level = contentLevel(difficulty)
  const pool = level === 'hard' ? [...SENTENCES.hard, ...SENTENCES.medium.slice(0, 4)] : SENTENCES[level]
  const item = pick(pool)
  const answer = item.tiles.join(ORDER_JOIN)
  const accept = item.accept?.map((order) => order.join(ORDER_JOIN))
  let mixed = shuffle(item.tiles)
  while (mixed.join(ORDER_JOIN) === answer || accept?.includes(mixed.join(ORDER_JOIN))) {
    mixed = shuffle(item.tiles)
  }
  const sentence = `${item.tiles.join('')}。`
  return {
    prompt: '將詞語排成一句通順嘅句子。',
    input: 'order',
    tiles: mixed.map((text) => ({ id: text, text })),
    answer,
    accept,
    answerText: sentence,
    speak: mixed.join('，'),
    explain: `句子係：${sentence}`,
  }
}
