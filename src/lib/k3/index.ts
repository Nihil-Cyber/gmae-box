import type { Difficulty, Question, ShapeKind } from '../../types'
import { pick, randInt, shuffle } from '../random'
import { contentLevel } from '../skill'
import type { Gem, K3Art, K3Figure, Maze, SceneShape } from './figure'

const COLORS = ['#E24C3B', '#2B78B5', '#F2B04A', '#4DAA68', '#7463AE', '#F08A9E']
const SHAPES: { kind: ShapeKind; name: string }[] = [
  { kind: 'circle', name: '圓形' },
  { kind: 'square', name: '正方形' },
  { kind: 'triangle', name: '三角形' },
  { kind: 'star', name: '星形' },
  { kind: 'heart', name: '心形' },
  { kind: 'hexagon', name: '六邊形' },
  { kind: 'diamond', name: '菱形' },
]
const ITEMS = [
  { id: 'apple', name: '蘋果', unit: '個' },
  { id: 'banana', name: '香蕉', unit: '隻' },
  { id: 'candy', name: '糖', unit: '粒' },
  { id: 'ice-cream', name: '雪糕', unit: '個' },
  { id: 'ball', name: '波', unit: '個' },
  { id: 'flower', name: '花', unit: '朵' },
] as const
const ANIMALS = [
  { id: 'cat', name: '小貓' },
  { id: 'dog', name: '小狗' },
  { id: 'cow', name: '牛牛' },
  { id: 'sheep', name: '綿羊' },
  { id: 'horse', name: '馬仔' },
]
const LETTERS = ['A', 'B', 'C', 'D']
const DAYS = ['日', '一', '二', '三', '四', '五', '六']

type Extra = {
  expression?: string
  figure?: K3Figure
  art?: Record<string, K3Art>
  explain?: string
  answerText?: string
}

function ask(prompt: string, answer: string | number, choices: (string | number)[], extra: Extra = {}): Question {
  const { figure, art, ...rest } = extra
  return {
    prompt,
    speak: prompt,
    answer: String(answer),
    input: 'choice',
    twoCol: true,
    choices: choices.map(String),
    ...rest,
    ...(figure ? { k3: figure } : {}),
    ...(art ? { choiceArt: art } : {}),
  }
}

/** 四個由細到大嘅數字選項；traps 係小朋友易犯嘅錯。 */
export function numberChoices(answer: number, traps: number[] = []): number[] {
  const set = new Set([answer])
  for (const n of [...traps, ...shuffle([answer - 1, answer + 1, answer + 2, answer - 2]), answer + 3, answer + 4]) {
    if (set.size < 4 && n >= 0) set.add(n)
  }
  return [...set].sort((a, b) => a - b)
}

/** 圖畫選項用 A–D 做名。第一幅係啱嘅。 */
function letters(right: K3Art, wrong: K3Art[]): { answer: string; choices: string[]; art: Record<string, K3Art> } {
  const all = shuffle([right, ...wrong.slice(0, 3)])
  const choices = LETTERS.slice(0, all.length)
  return {
    answer: LETTERS[all.indexOf(right)]!,
    choices,
    art: Object.fromEntries(all.map((item, i) => [LETTERS[i]!, item])),
  }
}

// ---------- 初級（甲部） ----------

function plusMinus(): Question {
  if (Math.random() < 0.5) {
    const a = randInt(3, 12)
    const b = randInt(1, 8)
    return ask('計一計，等於幾多？', a + b, numberChoices(a + b, [Math.abs(a - b)]), { expression: `${a} + ${b}` })
  }
  const a = randInt(6, 18)
  const b = randInt(1, Math.min(9, a - 1))
  return ask('計一計，等於幾多？', a - b, numberChoices(a - b, [a + b]), { expression: `${a} − ${b}` })
}

function threeNumbers(): Question {
  const a = randInt(3, 9)
  const b = randInt(1, 5)
  const c = randInt(1, 5)
  const plus = Math.random() < 0.6
  const value = plus ? a + b + c : a + b - c
  return ask('由左邊計起，等於幾多？', value, numberChoices(value, [a + b]), {
    expression: `${a} + ${b} ${plus ? '+' : '−'} ${c}`,
  })
}

function shadow(): Question {
  const [right, ...rest] = shuffle(['cat', 'fish', 'bird', 'banana', 'car', 'house', 'star', 'flower', 'horse', 'chicken', 'apple'])
  const opts = letters({ t: 'pic', id: right!, shadow: true }, rest.map((id) => ({ t: 'pic', id, shadow: true })))
  return ask('邊個係佢嘅影？', opts.answer, opts.choices, {
    figure: { f: 'row', items: [{ t: 'pic', id: right! }] },
    art: opts.art,
  })
}

function oddEven(): Question {
  const values = shuffle(Array.from({ length: 12 }, (_, i) => i + 1)).slice(0, 5)
  const odd = Math.random() < 0.5
  const count = values.filter((n) => n % 2 === (odd ? 1 : 0)).length
  return ask(`入面有幾多個${odd ? '單' : '雙'}數？`, count, numberChoices(count, [5 - count]), {
    figure: { f: 'numbers', values },
  })
}

function countShapes(): Question {
  const cars = randInt(2, 3)
  const shapes: SceneShape[] = []
  for (let i = 0; i < cars; i += 1) {
    const x = 14 + i * 94
    const c = COLORS[i]!
    if (i < cars - 1) shapes.push({ s: 'block', c: '#9C6B45', x: x + 80, y: 110, w: 18, h: 8 })
    shapes.push({ s: 'block', c, x, y: 84, w: 84, h: 48 })
    for (const wx of Math.random() < 0.5 ? [6, 50] : [28]) {
      shapes.push({ s: 'circle', c: '#2B2118', x: x + wx - 6, y: 116, w: 42, h: 42 })
    }
    const top = pick(['triangle', 'star', 'circle'] as const)
    shapes.push({ s: top, c: pick(['#F7C948', '#F08A9E']), x: x + 14, y: 26, w: 58, h: 58 })
  }
  const target = pick(SHAPES.filter(({ kind }) => shapes.some((item) => item.s === kind)))
  const count = shapes.filter((item) => item.s === target.kind).length
  return ask(`圖入面有幾多個${target.name}？`, count, numberChoices(count), { figure: { f: 'scene', shapes } })
}

function ropes(): Question {
  const waves = shuffle([0, 2, 4, 7])
  const short = Math.random() < 0.5
  const answer = LETTERS[waves.indexOf(short ? 0 : 7)]!
  return ask(`拉直晒啲繩，邊條最${short ? '短' : '長'}？`, answer, LETTERS, {
    figure: { f: 'ropes', waves },
  })
}

function oddOneOut(): Question {
  const sets = [
    { why: '動物', items: ANIMALS },
    {
      why: '食物',
      items: [ITEMS[0], ITEMS[1], ITEMS[2], ITEMS[3]],
    },
    {
      why: '車',
      items: [{ id: 'car', name: '車仔' }, { id: 'bike', name: '單車' }, { id: 'fire-truck', name: '消防車' }],
    },
  ]
  const [main, other] = shuffle(sets)
  const odd = pick(other!.items)
  const all = shuffle([...shuffle(main!.items).slice(0, 3), odd])
  return ask('邊個同其他唔同類？', odd.name, all.map((item) => item.name), {
    art: Object.fromEntries(all.map((item) => [item.name, { t: 'pic', id: item.id } as K3Art])),
    explain: `其他三個都係${main!.why}，${odd.name}唔係。`,
  })
}

function sequence(): Question {
  const step = pick([1, 2, 2, 3, 5, -1, -2])
  const start = step > 0 ? randInt(1, 5) : randInt(12, 18)
  const all = Array.from({ length: 6 }, (_, i) => start + i * step)
  const answer = all[5]!
  return ask('跟住規律，「？」係幾多？', answer, numberChoices(answer, [all[4]!, answer + step]), {
    figure: { f: 'numbers', values: [...all.slice(0, 5), null] },
  })
}

function topShape(): Question {
  const picks = shuffle(SHAPES).slice(0, 4)
  const colors = shuffle(COLORS)
  const shapes = picks.map(({ kind }, i): SceneShape => ({
    s: kind,
    c: colors[i]!,
    // 隔籬兩個一定要疊到，先分得出上下。
    x: 35 + i * 40,
    y: i % 2 ? 42 : 10,
    w: 110,
    h: 110,
  }))
  const top = Math.random() < 0.6
  const answer = picks[top ? 3 : 0]!.name
  // 圖入面由左疊到右；反轉一半，免得答案永遠喺右邊。
  const flip = Math.random() < 0.5
  return ask(`邊個圖形疊喺最${top ? '上' : '下'}面？`, answer, shuffle(picks).map((item) => item.name), {
    figure: { f: 'scene', shapes: flip ? shapes.map((item) => ({ ...item, x: 300 - item.x - item.w })) : shapes },
    art: Object.fromEntries(
      picks.map(({ kind, name }, i) => [name, { t: 'shape', shape: kind, color: colors[i]! } as K3Art]),
    ),
  })
}

function compareNumbers(): Question {
  const values = shuffle(Array.from({ length: 30 }, (_, i) => i + 1)).slice(0, 4)
  const big = Math.random() < 0.5
  return ask(`邊個數最${big ? '大' : '細'}？`, big ? Math.max(...values) : Math.min(...values), values)
}

// ---------- 中級（乙部） ----------

function wordProblem(name: string): Question {
  const item = pick(ITEMS)
  const a = randInt(5, 9)
  const b = randInt(2, a - 1)
  const total = Math.random() < 0.5
  const answer = total ? a + b : a - b
  const lead = `${name}有 ${a} ${item.unit}${item.name}，妹妹有 ${b} ${item.unit}。`
  return ask(
    lead + (total ? `一共有幾多${item.unit}？` : `${name}多過妹妹幾多${item.unit}？`),
    answer,
    numberChoices(answer, [total ? a - b : a + b]),
    {
      figure: { f: 'groups', rows: [{ pic: item.id, n: a }, { pic: item.id, n: b }] },
      explain: total ? `合埋用加法：${a} + ${b} = ${answer}` : `比較相差用減法：${a} − ${b} = ${answer}`,
    },
  )
}

function dotPattern(): Question {
  const [red, green] = ['#E24C3B', '#4DAA68']
  const up = Math.random() < 0.5
  const first = up ? 1 : 5
  const at = (i: number) => (up ? first + i : first - i)
  const answer = at(3)
  const fixed = randInt(1, 3)
  const items: (K3Art | null)[] = []
  for (let i = 0; i < 4; i += 1) {
    items.push({ t: 'dots', color: red, n: fixed })
    items.push(i === 3 ? null : { t: 'dots', color: green, n: at(i) })
  }
  const opts = letters({ t: 'dots', color: green, n: answer }, [
    { t: 'dots', color: red, n: fixed },
    { t: 'dots', color: green, n: at(2) },
    { t: 'dots', color: green, n: answer + (up ? 1 : 3) },
  ])
  return ask('跟住規律，「？」應該係邊個？', opts.answer, opts.choices, {
    figure: { f: 'row', items },
    art: opts.art,
    explain: `紅點一直都係 ${fixed} 粒；綠點每次${up ? '多' : '少'} 1 粒，所以係綠色 ${answer} 粒。`,
  })
}

function outfits(): Question {
  const good = randInt(2, 3)
  const plain = randInt(1, 2)
  const shoes = shuffle(COLORS).slice(0, randInt(2, 3))
  const colors = shuffle(COLORS)
  const tops = shuffle(Array.from({ length: good + plain }, (_, i) => ({ color: colors[i]!, star: i < good })))
  const answer = good * shoes.length
  return ask(
    '揀 1 件有星星嘅衫，再揀 1 對鞋，有幾多種配搭？',
    answer,
    numberChoices(answer, [tops.length * shoes.length, good + shoes.length]),
    {
      figure: { f: 'outfits', tops, shoes },
      explain: `有星星嘅衫有 ${good} 件，每件都可以配 ${shoes.length} 對鞋：${Array(good).fill(shoes.length).join(' + ')} = ${answer}`,
    },
  )
}

export function countSquares(cells: [number, number][]): number {
  const has = new Set(cells.map(([r, c]) => `${r},${c}`))
  let total = 0
  for (const [r, c] of cells) {
    for (let size = 1; size <= 3; size += 1) {
      let full = true
      for (let i = 0; i < size; i += 1) for (let j = 0; j < size; j += 1) full &&= has.has(`${r + i},${c + j}`)
      if (full) total += 1
    }
  }
  return total
}

function squares(): Question {
  const rows = pick([
    ['.XX', 'XXX', 'XX.'],
    ['XX.', 'XXX'],
    ['XXX', 'XXX'],
    ['XX', 'XX', 'X.'],
    ['.XX', '.XX', 'XX.'],
    ['XXX', 'XX.', 'XX.'],
  ])
  const cells = rows.flatMap((row, r) => [...row].flatMap((ch, c): [number, number][] => (ch === 'X' ? [[r, c]] : [])))
  const answer = countSquares(cells)
  return ask('圖入面一共有幾多個正方形？大嘅都要計。', answer, numberChoices(answer, [cells.length]), {
    figure: { f: 'grid', cells },
    explain: `細正方形有 ${cells.length} 個，4 個細嘅砌成嘅大正方形有 ${answer - cells.length} 個，一共 ${answer} 個。`,
  })
}

function queue(name: string): Question {
  const front = randInt(2, 7)
  const back = randInt(2, 7)
  const answer = front + back + 1
  return ask(
    `${name}排隊玩滑梯，前面有 ${front} 個人，後面有 ${back} 個人。一共有幾多人排隊？`,
    answer,
    numberChoices(answer, [front + back]),
    {
      figure: { f: 'queue', front, back },
      explain: `唔好漏咗${name}自己：${front} + 1 + ${back} = ${answer}`,
    },
  )
}

function cubes(): Question {
  // 後面一定唔矮過前面，每一條都見到頂，數目先唔會有爭議。
  const h: number[][] = []
  for (let r = 0; r < 2; r += 1) {
    h.push([])
    for (let c = 0; c < 3; c += 1) {
      const cap = Math.min(r ? h[r - 1]![c]! : 3, c ? h[r]![c - 1]! : 3)
      h[r]!.push(r === 0 ? randInt(1, cap) : randInt(0, cap))
    }
  }
  const answer = h.flat().reduce((a, b) => a + b, 0)
  const hidden = h.flat().filter(Boolean).length
  return ask('砌呢個圖形，用咗幾多個方塊？俾人遮住嘅都要計。', answer, numberChoices(answer, [hidden]), {
    figure: { f: 'cubes', h },
    explain: `逐條數高度：${h.flat().filter(Boolean).join(' + ')} = ${answer}`,
  })
}

function share(): Question {
  const plates = randInt(2, 4)
  const each = randInt(2, plates === 4 ? 3 : 4)
  const item = pick(ITEMS)
  return ask(
    `將 ${plates * each} ${item.unit}${item.name}平均分俾 ${plates} 個小朋友，每人有幾多${item.unit}？`,
    each,
    numberChoices(each, [plates]),
    {
      figure: { f: 'groups', rows: [{ pic: item.id, n: plates * each }] },
      explain: `${plates} 個人，每人 ${each} ${item.unit}：${Array(plates).fill(each).join(' + ')} = ${plates * each}`,
    },
  )
}

function missingNumber(): Question {
  const answer = randInt(2, 9)
  const other = randInt(2, 9)
  const [expression, explain] = pick([
    [`？ + ${other} = ${answer + other}`, `${answer + other} − ${other} = ${answer}`],
    [`${answer + other} − ？ = ${other}`, `${answer + other} − ${other} = ${answer}`],
    [`？ − ${other} = ${answer}`, `${answer} + ${other} = ${answer + other}`],
  ])
  const value = expression!.startsWith('？ −') ? answer + other : answer
  return ask('「？」係邊個數？', value, numberChoices(value, [Math.abs(answer - other)]), { expression, explain })
}

function polygon(): Question {
  const { kind, sides } = pick([
    { kind: 'triangle', sides: 3 },
    { kind: 'square', sides: 4 },
    { kind: 'pentagon', sides: 5 },
    { kind: 'hexagon', sides: 6 },
  ] as const)
  return ask('呢個圖形有幾多條直邊？', sides, [3, 4, 5, 6], {
    figure: { f: 'row', items: [{ t: 'shape', shape: kind, color: pick(COLORS) }] },
    explain: `有 ${sides} 條邊，叫做${{ 3: '三角形', 4: '正方形', 5: '五邊形', 6: '六邊形' }[sides]}。`,
  })
}

function measure(): Question {
  const from = randInt(0, 3)
  const len = randInt(3, 6)
  return ask('枝筆有幾多格咁長？', len, numberChoices(len, [from + len]), {
    figure: { f: 'measure', from, to: from + len },
    explain: `由筆頭數到筆尾，一共 ${len} 格。`,
  })
}

function weekday(): Question {
  const today = randInt(0, 6)
  const { word, add } = pick([
    { word: '聽日', add: 1 },
    { word: '後日', add: 2 },
    { word: '3 日後', add: 3 },
    { word: '尋日', add: 6 },
  ])
  const label = (n: number) => `星期${DAYS[n % 7]}`
  const answer = label(today + add)
  const wrong = shuffle([0, 1, 2, 3, 4, 5, 6].map((n) => label(n)).filter((d) => d !== answer)).slice(0, 3)
  return ask(`今日係${label(today)}，${word}係星期幾？`, answer, shuffle([answer, ...wrong]), {
    explain: `${word}係${answer}。星期六之後係星期日，跟住係星期一。`,
  })
}

function timeText(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
}

function timeChoices(answer: number, traps: number[]): string[] {
  const set = new Set([answer])
  for (const n of [...traps, answer + 30, answer - 30, answer + 60, answer - 60]) if (set.size < 4) set.add(n)
  return [...set].sort((a, b) => a - b).map(timeText)
}

function hoursLater(): Question {
  const h = randInt(2, 8)
  const m = pick([0, 30])
  const add = randInt(1, 3)
  const now = h * 60 + m
  const answer = now + add * 60
  return ask(`望下個鐘，${add} 個鐘頭之後係幾點？`, timeText(answer), timeChoices(answer, [now]), {
    figure: { f: 'clock', h, m },
    explain: `而家係 ${timeText(now)}，過 ${add} 個鐘頭就係 ${timeText(answer)}。`,
  })
}

// 用波仔唔用動物：「小貓大過馬」同小朋友識嘅嘢相反，會變咗考常識。
const BALLS = [
  { name: '紅波', color: '#E24C3B' },
  { name: '藍波', color: '#2B78B5' },
  { name: '黃波', color: '#F7C948' },
  { name: '綠波', color: '#4DAA68' },
]

function tallest(): Question {
  const [a, b, c] = shuffle(BALLS)
  const { more, most, least } = pick([
    { more: '貴', most: '最貴', least: '最平' },
    { more: '重', most: '最重', least: '最輕' },
    { more: '大', most: '最大', least: '最細' },
  ])
  const top = Math.random() < 0.5
  const answer = (top ? a! : c!).name
  const all = shuffle([a!, b!, c!])
  const facts = shuffle([`${a!.name}${more}過${b!.name}`, `${b!.name}${more}過${c!.name}`])
  return ask(`${facts.join('，')}。邊個${top ? most : least}？`, answer, all.map((x) => x.name), {
    art: Object.fromEntries(all.map((x) => [x.name, { t: 'shape', shape: 'circle', color: x.color } as K3Art])),
    explain: `由${most}排到${least}：${a!.name}、${b!.name}、${c!.name}。`,
  })
}

// ---------- 高級（丙部） ----------

function ring(): Question {
  const full = shuffle(['apple', 'banana', 'candy', 'ice-cream', 'star', 'flower'])
  const turn = randInt(1, 5)
  const after = full.map((_, i) => full[(i - turn + 6) % 6]!)
  const seen = randInt(0, 5)
  const askAt = (seen + randInt(2, 5)) % 6
  const turned = after.map((id, i) => (i === seen || i === (seen + 1) % 6 ? id : null))
  const show = askAt === (seen + 1) % 6 ? (askAt + 1) % 6 : askAt
  const opts = letters(
    { t: 'pic', id: after[show]! },
    shuffle(after.filter((_, i) => i !== show && turned[i] === null)).map((id) => ({ t: 'pic', id })),
  )
  return ask('右邊個圈係左邊個圈轉咗之後嘅樣。「？」係乜嘢？', opts.answer, opts.choices, {
    figure: { f: 'ring', full, turned, ask: show },
    art: opts.art,
    explain: '圖案嘅次序冇變，由見到嗰兩個開始，順時針逐個數就搵到。',
  })
}

function dotCode(): Question {
  const v = shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 4)
  const sum = (on: number[]) => on.reduce((total, i) => total + v[i]!, 0)
  const samples = [[0], [0, 1], [2], [2, 3]].map((on) => ({ on, n: sum(on) }))
  const target = pick([[1, 3], [1, 2], [0, 3], [0, 1, 3]])
  const answer = sum(target)
  return ask('每個位置嘅點代表一個數。最底嗰幅圖係幾多？', answer, numberChoices(answer, [target.length]), {
    figure: { f: 'code', samples, ask: target },
    explain: `先搵每個位代表幾多，再加埋：${target.map((i) => v[i]).join(' + ')} = ${answer}`,
  })
}

const GEM_NAMES: Record<Gem, string> = { green: '綠寶石', gold: '金寶石', purple: '紫寶石', red: '紅寶石' }

function gems(): Question {
  const [x, y, z] = shuffle(Object.keys(GEM_NAMES) as Gem[]) as [Gem, Gem, Gem, Gem]
  const g = (...list: Gem[]): K3Art[] => list.map((gem) => ({ t: 'gem', gem }))
  const scale = (heavy: K3Art[], light: K3Art[]) =>
    Math.random() < 0.5
      ? { l: heavy, r: light, tip: 'l' as const }
      : { l: light, r: heavy, tip: 'r' as const }
  const light = Math.random() < 0.5
  const all = shuffle([x, y, z])
  return ask(`望下天平，邊粒寶石最${light ? '輕' : '重'}？`, GEM_NAMES[light ? z : x], all.map((gem) => GEM_NAMES[gem]), {
    figure: { f: 'balance', scales: shuffle([scale(g(x, z), g(y, z)), scale(g(y, x), g(z, x))]) },
    art: Object.fromEntries(all.map((gem) => [GEM_NAMES[gem], { t: 'gem', gem } as K3Art])),
    explain: `兩邊一樣嘅寶石可以一齊攞走。${GEM_NAMES[x]}重過${GEM_NAMES[y]}，${GEM_NAMES[y]}重過${GEM_NAMES[z]}。`,
  })
}

function swap(): Question {
  const [big, small] = shuffle(ITEMS.slice(0, 5))
  const each = randInt(2, 4)
  const n = randInt(2, 3)
  const answer = each * n
  const many = (id: string, count: number): K3Art[] => Array.from({ length: count }, () => ({ t: 'pic', id }))
  return ask(
    `1 ${big!.unit}${big!.name}同 ${each} ${small!.unit}${small!.name}一樣重。${n} ${big!.unit}${big!.name}同幾多${small!.unit}${small!.name}一樣重？`,
    answer,
    numberChoices(answer, [each + n, each]),
    {
      figure: { f: 'balance', scales: [{ l: many(big!.id, 1), r: many(small!.id, each), tip: '=' }] },
      explain: `每${big!.unit}${big!.name}換 ${each} ${small!.unit}${small!.name}：${Array(n).fill(each).join(' + ')} = ${answer}`,
    },
  )
}

function fastClock(name: string): Question {
  const shown = randInt(7, 10) * 60 + 30
  const travel = pick([30, 60, 90])
  const answer = shown - 30 + travel
  const word = { 30: '半個鐘', 60: '1 個鐘', 90: '1 個半鐘' }[travel]!
  return ask(
    `呢個鐘行快咗半個鐘。${name}呢個時候出門，行咗${word}到公園。真正到達時間係幾點？`,
    timeText(answer),
    timeChoices(answer, [shown + travel, shown]),
    {
      figure: { f: 'clock', h: shown / 60 - 0.5, m: 30 },
      explain: `鐘面係 ${timeText(shown)}，行快咗半個鐘，真正係 ${timeText(shown - 30)}。再過${word}就係 ${timeText(answer)}。`,
    },
  )
}

function smartSum(): Question {
  const a = randInt(1, 9)
  const ten = pick([10, 20])
  const c = randInt(2, ten === 20 ? 9 : 15)
  const b = ten - a
  return ask('搵好朋友先加，計得快啲！等於幾多？', ten + c, numberChoices(ten + c, [ten + c - 10]), {
    expression: `${a} + ${c} + ${b}`,
    explain: `先計 ${a} + ${b} = ${ten}，再加 ${c}，就係 ${ten + c}。`,
  })
}

const OPS = ['＋＋', '＋－', '－＋', '－－']

export function applyOps(a: number, b: number, c: number, ops: string): number {
  return a + (ops[0] === '＋' ? b : -b) + (ops[1] === '＋' ? c : -c)
}

function fillOps(): Question {
  const b = randInt(1, 5)
  let c = randInt(1, 5)
  if (c === b) c = (c % 5) + 1
  const a = randInt(b + c + 1, 12)
  const answer = pick(OPS)
  const total = applyOps(a, b, c, answer)
  return ask('兩個圓圈順次序要填咩符號？', answer, OPS, {
    expression: `${a} ○ ${b} ○ ${c} = ${total}`,
    explain: `${a} ${answer[0]} ${b} ${answer[1]} ${c} = ${total}`,
  })
}

export function makeMaze(size = 6): { maze: Maze; answer: string } {
  const corners = [0, size - 1, size * (size - 1), size * size - 1]
  const pics = shuffle(['apple', 'banana', 'ice-cream', 'candy'])
  const owner = new Array<number>(size * size).fill(-1)
  const steps = new Array<number>(size * size).fill(0)
  const open: number[][] = Array.from({ length: size * size }, () => [])
  corners.forEach((cell, i) => (owner[cell] = i))
  const near = (cell: number) => {
    const r = Math.floor(cell / size)
    const c = cell % size
    return [
      ...(r > 0 ? [cell - size] : []),
      ...(r < size - 1 ? [cell + size] : []),
      ...(c > 0 ? [cell - 1] : []),
      ...(c < size - 1 ? [cell + 1] : []),
    ]
  }
  // 四個出口各自長出一棵樹，樹同樹之間有牆，所以每個起點只去到一個出口。
  for (;;) {
    const edges = owner.flatMap((own, cell) =>
      own < 0 ? [] : near(cell).filter((n) => owner[n]! < 0).map((n) => [cell, n] as const),
    )
    if (!edges.length) break
    const [from, to] = pick(edges)
    owner[to] = owner[from]!
    steps[to] = steps[from]! + 1
    open[from]!.push(to)
    open[to]!.push(from)
  }
  const inner = owner.map((_, cell) => cell).filter((cell) => near(cell).length === 4)
  const far = Math.max(...inner.map((cell) => steps[cell]!))
  const start = pick(inner.filter((cell) => steps[cell]! >= Math.max(3, far - 2)))
  return {
    maze: { size, open, start, exits: corners.map((cell, i) => ({ cell, pic: pics[i]! })) },
    answer: pics[owner[start]!]!,
  }
}

function mazeQuestion(): Question {
  const { maze, answer } = makeMaze()
  const items = ITEMS.filter((item) => maze.exits.some((exit) => exit.pic === item.id))
  return ask('小狗跟住路行，唔可以穿牆，會搵到乜嘢？', items.find((item) => item.id === answer)!.name, items.map((x) => x.name), {
    figure: { f: 'maze', maze },
    art: Object.fromEntries(items.map((item) => [item.name, { t: 'pic', id: item.id } as K3Art])),
  })
}

function frontView(): Question {
  const back = pick([[1, 3, 2], [2, 1, 3], [3, 1, 2], [1, 2, 3], [2, 3, 1], [3, 1, 1], [1, 3, 1], [2, 1, 2]])
  const front = back.map(() => randInt(0, 1))
  const flat = (cols: number[]) => ({ t: 'view', cols }) as K3Art
  const pool = [[1, 3, 2], [2, 1, 3], [3, 1, 2], [1, 2, 3], [2, 3, 1], [3, 2, 1], [1, 1, 3], [3, 1, 1], [1, 3, 1], [2, 1, 2], [2, 2, 1]]
  const opts = letters(flat(back), shuffle(pool.filter((cols) => cols.join() !== back.join())).map(flat))
  return ask('跟住箭嘴方向望過去，會見到邊幅圖？', opts.answer, opts.choices, {
    figure: { f: 'cubes', h: [back, front], arrow: true },
    art: opts.art,
    explain: `由左到右，每條最高嘅方塊係 ${back.join('、')} 個。`,
  })
}

function parallel(): Question {
  const a = pick([0, 30, 60, 90, 120, 150])
  const wrong = shuffle([25, 40, -25, -40, 55]).slice(0, 3).map((turn): K3Art => {
    const base = pick([0, 30, 60, 90, 120, 150])
    return { t: 'lines', a: base, b: base + turn }
  })
  const opts = letters({ t: 'lines', a, b: a }, wrong)
  return ask('邊兩條線係平行線？點樣延長都唔會撞埋。', opts.answer, opts.choices, {
    art: opts.art,
    explain: '平行線方向一樣，中間嘅距離永遠一樣闊。',
  })
}

function overlay(): Question {
  const [a, b, c, d] = shuffle(['circle', 'square', 'triangle', 'diamond', 'star'] as ShapeKind[]) as [ShapeKind, ShapeKind, ShapeKind, ShapeKind]
  const mix = (...shapes: ShapeKind[]): K3Art => ({ t: 'overlay', shapes })
  const opts = letters(mix(a, b), [mix(a, c), mix(d, b), mix(c, d)])
  return ask('將兩張透明膠片疊埋一齊，會變成邊幅圖？', opts.answer, opts.choices, {
    figure: { f: 'row', items: [mix(a), mix(b)], join: '+' },
    art: opts.art,
  })
}

function whoAte(): Question {
  const [x, y, z] = shuffle(ITEMS.slice(0, 4)) as [(typeof ITEMS)[number], (typeof ITEMS)[number], (typeof ITEMS)[number]]
  const [a, b, c] = shuffle(ANIMALS)
  const all = shuffle([x, y, z])
  return ask(
    `${a!.name}、${b!.name}同${c!.name}各自揀咗一樣唔同嘅嘢食。${a!.name}揀咗${x.name}，${b!.name}冇揀${y.name}。${c!.name}揀咗乜嘢？`,
    y.name,
    all.map((item) => item.name),
    {
      figure: { f: 'row', items: [a!, b!, c!].map((who) => ({ t: 'pic', id: who.id })) },
      art: Object.fromEntries(all.map((item) => [item.name, { t: 'pic', id: item.id } as K3Art])),
      explain: `${x.name}俾${a!.name}揀咗，${b!.name}又冇揀${y.name}，即係揀咗${z.name}。剩返${y.name}就係${c!.name}嘅。`,
    },
  )
}

type Maker = (name: string) => Question

export const K3_MAKERS: Record<'easy' | 'medium' | 'hard', Maker[]> = {
  easy: [plusMinus, threeNumbers, shadow, oddEven, countShapes, ropes, oddOneOut, sequence, topShape, compareNumbers],
  medium: [wordProblem, dotPattern, outfits, squares, queue, cubes, share, missingNumber, polygon, measure, weekday, hoursLater, tallest],
  hard: [ring, dotCode, gems, swap, fastClock, smartSum, fillOps, mazeQuestion, frontView, parallel, overlay, whoAte],
}

const bags: Record<string, Maker[]> = {}

/** 逐個題型輪住出，一局 10 題唔會成日撞同一種。 */
export function makeK3(difficulty: Difficulty, name = '小朋友'): Question {
  const level = contentLevel(difficulty)
  if (!bags[level]?.length) bags[level] = shuffle(K3_MAKERS[level])
  return bags[level]!.pop()!(name)
}
