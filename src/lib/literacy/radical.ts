import type { Difficulty, Question } from '../../types'
import { contentLevel } from '../skill'
import { pick, shuffle } from '../random'

/** 部首：字嘅邊旁位置一定係呢個部件，所以題目唔會有第二個啱嘅答案。 */
export const RADICALS = [
  { name: '三點水', part: '氵', about: '水', chars: ['河', '海', '湖', '游', '洗', '汗'] },
  { name: '木字旁', part: '木', about: '樹同木頭', chars: ['樹', '林', '枝', '橋', '椅'] },
  { name: '口字旁', part: '口', about: '用口做嘅嘢', chars: ['吃', '喝', '唱', '叫', '吹'] },
  { name: '提手旁', part: '扌', about: '用手做嘅嘢', chars: ['打', '拍', '拉', '推', '抱'] },
  { name: '火字旁', part: '火', about: '火', chars: ['燒', '燈', '炒', '煙'] },
  { name: '草花頭', part: '艹', about: '花草植物', chars: ['花', '草', '茶', '菜', '葉'] },
  { name: '虫字旁', part: '虫', about: '蟲同細小動物', chars: ['蚊', '蝦', '蛇', '蝶', '蟻'] },
  { name: '女字旁', part: '女', about: '女性', chars: ['媽', '姐', '妹', '姑'] },
  { name: '豎心旁', part: '忄', about: '心情', chars: ['怕', '快', '情', '慢'] },
  { name: '金字旁', part: '金', about: '金屬', chars: ['針', '鐘', '銀', '錢'] },
  { name: '言字旁', part: '言', about: '說話', chars: ['說', '話', '讀', '語'] },
  { name: '足字旁', part: '足', about: '腳', chars: ['跑', '跳', '踢', '路'] },
  { name: '食字旁', part: '食', about: '食物', chars: ['飯', '餅', '飽', '餓'] },
] as const

export const COMPOUNDS = [
  { char: '河', parts: ['氵', '可'], word: '河水' },
  { char: '海', parts: ['氵', '每'], word: '大海' },
  { char: '池', parts: ['氵', '也'], word: '水池' },
  { char: '地', parts: ['土', '也'], word: '草地' },
  { char: '他', parts: ['亻', '也'], word: '他們' },
  { char: '休', parts: ['亻', '木'], word: '休息' },
  { char: '媽', parts: ['女', '馬'], word: '媽媽' },
  { char: '安', parts: ['宀', '女'], word: '平安' },
  { char: '唱', parts: ['口', '昌'], word: '唱歌' },
  { char: '鳴', parts: ['口', '鳥'], word: '鳥鳴' },
  { char: '問', parts: ['門', '口'], word: '問題' },
  { char: '燈', parts: ['火', '登'], word: '電燈' },
  { char: '蚊', parts: ['虫', '文'], word: '蚊子' },
  { char: '明', parts: ['日', '月'], word: '明天' },
  { char: '星', parts: ['日', '生'], word: '星星' },
  { char: '草', parts: ['艹', '早'], word: '小草' },
  { char: '花', parts: ['艹', '化'], word: '花朵' },
  { char: '男', parts: ['田', '力'], word: '男孩' },
  { char: '尖', parts: ['小', '大'], word: '尖尖' },
  { char: '橋', parts: ['木', '喬'], word: '大橋' },
  { char: '椅', parts: ['木', '奇'], word: '椅子' },
  { char: '打', parts: ['扌', '丁'], word: '打球' },
  { char: '拍', parts: ['扌', '白'], word: '拍手' },
  { char: '話', parts: ['言', '舌'], word: '說話' },
  { char: '雷', parts: ['雨', '田'], word: '打雷' },
  { char: '飯', parts: ['食', '反'], word: '吃飯' },
  { char: '糖', parts: ['米', '唐'], word: '糖果' },
  { char: '跑', parts: ['足', '包'], word: '跑步' },
  { char: '跳', parts: ['足', '兆'], word: '跳繩' },
] as const

type Family = { chars: readonly string[]; items: readonly { char: string; clue: string; why: string }[] }

export const FAMILIES: readonly Family[] = [
  {
    chars: ['清', '請', '情', '晴', '睛'],
    items: [
      { char: '清', clue: '河水好□，見到底', why: '有三點水，同水有關' },
      { char: '請', clue: '□坐', why: '有言字旁，同說話有關' },
      { char: '情', clue: '今日心□好好', why: '有豎心旁，同心情有關' },
      { char: '晴', clue: '雨停咗，天□喇', why: '有日字旁，同太陽有關' },
      { char: '睛', clue: '我有一對眼□', why: '有目字旁，同眼有關' },
    ],
  },
  {
    chars: ['抱', '跑', '飽', '泡'],
    items: [
      { char: '抱', clue: '媽媽□住我', why: '有提手旁，用手做' },
      { char: '跑', clue: '我去操場□步', why: '有足字旁，用腳做' },
      { char: '飽', clue: '食到好□', why: '有食字旁，同食有關' },
      { char: '泡', clue: '吹肥皂□', why: '有三點水，同水有關' },
    ],
  },
  {
    chars: ['吧', '把', '爬', '爸'],
    items: [
      { char: '把', clue: '一□雨傘', why: '有提手旁，可以用手揸' },
      { char: '爬', clue: '我去□山', why: '有「爪」，好似手腳一齊用' },
      { char: '爸', clue: '□□同媽媽', why: '有「父」，父親即係爸爸' },
    ],
  },
  {
    chars: ['他', '她', '地', '池'],
    items: [
      { char: '池', clue: '游泳□', why: '有三點水，同水有關' },
      { char: '地', clue: '草□', why: '有土字旁，同泥土有關' },
      { char: '她', clue: '□係我姐姐', why: '有女字旁，講女仔' },
      { char: '他', clue: '□係我哥哥', why: '有人字旁，講男仔' },
    ],
  },
]

function byRadical(): Question {
  const target = pick(RADICALS)
  const answer = pick(target.chars)
  // 「足」同「言」入面都有「口」，唔好同口字旁撈亂。
  const clash = target.part === '口' ? ['足', '言'] : []
  const others = shuffle(
    RADICALS.filter((r) => r !== target && !clash.includes(r.part)),
  ).slice(0, 3)
  const side = target.part === '艹' ? '上面' : '左邊'
  return {
    prompt: `邊個字嘅${side}係${target.name}？`,
    expression: target.part,
    input: 'choice',
    choices: shuffle([answer, ...others.map((r) => pick(r.chars))]),
    answer,
    speak: `邊個字嘅${side}係${target.name}？`,
    explain: `「${answer}」有${target.name}，多數同${target.about}有關。`,
  }
}

function join(): Question {
  const target = pick(COMPOUNDS)
  const near = COMPOUNDS.filter(
    (c) => c !== target && c.parts.some((p) => (target.parts as readonly string[]).includes(p)),
  )
  const rest = COMPOUNDS.filter((c) => c !== target && !near.includes(c))
  const others = [...shuffle(near).slice(0, 2), ...shuffle(rest)].slice(0, 3)
  const sum = target.parts.join(' ＋ ')
  return {
    prompt: '兩個部件砌埋，變成邊個字？',
    expression: sum,
    input: 'choice',
    choices: shuffle([target.char, ...others.map((c) => c.char)]),
    answer: target.char,
    speak: '兩個部件砌埋，變成邊個字？',
    explain: `${sum} ＝「${target.char}」，${target.word}嘅「${target.char}」。`,
  }
}

function family(): Question {
  const group = pick(FAMILIES)
  const item = pick(group.items)
  const others = shuffle(group.chars.filter((c) => c !== item.char)).slice(0, 3)
  return {
    prompt: '呢啲字好似樣，睇部首揀啱嗰個。',
    expression: item.clue,
    input: 'choice',
    choices: shuffle([item.char, ...others]),
    answer: item.char,
    speak: item.clue.replaceAll('□', item.char),
    explain: `「${item.char}」${item.why}。`,
  }
}

export function makeRadical(difficulty: Difficulty): Question {
  const level = contentLevel(difficulty)
  if (level === 'easy') return byRadical()
  if (level === 'medium') return pick([join, join, byRadical])()
  return pick([family, family, join])()
}
