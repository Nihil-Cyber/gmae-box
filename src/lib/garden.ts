import type { GardenSpot, GardenState } from '../types'
import { emptyGarden } from '../types'

export type ShopItem = {
  id: string
  name: string
  emoji: string
  cost: number
  blurb: string
  layer?: 'sky' | 'ground'
}

export const PETS: ShopItem[] = [
  { id: 'chick', name: '小雞', emoji: '🐥', cost: 6, blurb: '剛出世，好黏人' },
  { id: 'rabbit', name: '兔仔', emoji: '🐰', cost: 12, blurb: '鍾意食蘿蔔' },
  { id: 'cat', name: '小貓', emoji: '🐱', cost: 16, blurb: '會挨過來蹭你' },
  { id: 'dog', name: '小狗', emoji: '🐶', cost: 18, blurb: '聽到你就搖尾' },
  { id: 'panda', name: '熊貓', emoji: '🐼', cost: 28, blurb: '食飽就瞓' },
  { id: 'dragon', name: '小龍', emoji: '🐲', cost: 40, blurb: '家園守護者' },
  { id: 'penguin', name: '企鵝', emoji: '', cost: 14, blurb: '企喺雪上面等你' },
  { id: 'frog', name: '青蛙', emoji: '', cost: 10, blurb: '跳咗出嚟打招呼' },
  { id: 'hamster', name: '倉鼠', emoji: '', cost: 15, blurb: '揸住粒瓜子' },
  { id: 'pig', name: '豬仔', emoji: '', cost: 14, blurb: '圓嘟嘟，好溫柔' },
  { id: 'turtle', name: '烏龜', emoji: '', cost: 22, blurb: '慢慢行都追到你' },
  { id: 'owl', name: '貓頭鷹', emoji: '', cost: 24, blurb: '夜晚都陪住你' },
  { id: 'fox', name: '狐狸仔', emoji: '', cost: 20, blurb: '聰明又醒目' },
  { id: 'koala', name: '樹熊', emoji: '', cost: 22, blurb: '攬住就唔放手' },
  { id: 'elephant', name: '小象', emoji: '', cost: 26, blurb: '長鼻仔會噴水' },
  { id: 'lion', name: '小獅子', emoji: '', cost: 30, blurb: '鬃毛好威風' },
  { id: 'monkey', name: '馬騮仔', emoji: '', cost: 20, blurb: '最鍾意食香蕉' },
  { id: 'hedgehog', name: '刺蝟', emoji: '', cost: 18, blurb: '背脊帶住個小蘋果' },
  { id: 'deer', name: '小鹿', emoji: '', cost: 26, blurb: '身上有白色小點' },
  { id: 'unicorn', name: '獨角獸', emoji: '', cost: 45, blurb: '彩虹鬃毛好夢幻' },
]

export const DECORS: ShopItem[] = [
  { id: 'sun', name: '太陽', emoji: '☀️', cost: 6, blurb: '掛上天', layer: 'sky' },
  { id: 'moon', name: '月亮', emoji: '🌙', cost: 6, blurb: '夜晚陪伴', layer: 'sky' },
  { id: 'stars', name: '星空', emoji: '✨', cost: 8, blurb: '閃一閃', layer: 'sky' },
  { id: 'rainbow', name: '彩虹', emoji: '🌈', cost: 12, blurb: '雨後七色', layer: 'sky' },
  { id: 'cloud', name: '白雲', emoji: '☁️', cost: 5, blurb: '慢慢飄', layer: 'sky' },
  { id: 'flower', name: '小花', emoji: '🌸', cost: 4, blurb: '香香地', layer: 'ground' },
  { id: 'tree', name: '大樹', emoji: '🌳', cost: 7, blurb: '遮陰乘涼', layer: 'ground' },
  { id: 'mushroom', name: '蘑菇', emoji: '🍄', cost: 5, blurb: '矮矮圓圓', layer: 'ground' },
  { id: 'house', name: '小屋', emoji: '🏠', cost: 14, blurb: '寵物嘅家', layer: 'ground' },
  { id: 'fountain', name: '噴泉', emoji: '⛲', cost: 12, blurb: '水花四濺', layer: 'ground' },
  { id: 'lantern', name: '燈籠', emoji: '🏮', cost: 8, blurb: '暖暖光', layer: 'ground' },
  { id: 'balloon', name: '氣球', emoji: '🎈', cost: 4, blurb: '輕飄飄', layer: 'ground' },
  { id: 'pond', name: '小池', emoji: '💧', cost: 10, blurb: '可以照鏡', layer: 'ground' },
  { id: 'fence', name: '木欄', emoji: '🪵', cost: 6, blurb: '圍住草地', layer: 'ground' },
  { id: 'berry', name: '果樹', emoji: '🍎', cost: 9, blurb: '有得摘', layer: 'ground' },
  { id: 'kite', name: '風箏', emoji: '', cost: 8, blurb: '飛上天，尾巴甩甩', layer: 'sky' },
  { id: 'swing', name: '鞦韆', emoji: '', cost: 12, blurb: '蕩嚟蕩去好開心', layer: 'ground' },
  { id: 'bench', name: '長櫈', emoji: '', cost: 8, blurb: '坐低唞一唞', layer: 'ground' },
  { id: 'bush', name: '莓果樹叢', emoji: '', cost: 9, blurb: '結滿紅莓果', layer: 'ground' },
  { id: 'snowman', name: '雪人', emoji: '', cost: 10, blurb: '冬天一齊堆雪', layer: 'ground' },
  { id: 'pinwheel', name: '風車', emoji: '', cost: 6, blurb: '風一吹就轉', layer: 'ground' },
  { id: 'butterfly', name: '蝴蝶', emoji: '', cost: 6, blurb: '拍拍翼，飛嚟飛去', layer: 'sky' },
  { id: 'airballoon', name: '熱氣球', emoji: '', cost: 16, blurb: '帶你飛上天空', layer: 'sky' },
  { id: 'shootingstar', name: '流星', emoji: '', cost: 10, blurb: '快啲許個願', layer: 'sky' },
  { id: 'slide', name: '滑梯', emoji: '', cost: 14, blurb: '咻一聲滑落嚟', layer: 'ground' },
  { id: 'picnic', name: '野餐墊', emoji: '', cost: 8, blurb: '一齊食茶點', layer: 'ground' },
  { id: 'tent', name: '帳幕', emoji: '', cost: 14, blurb: '入去講故仔', layer: 'ground' },
  { id: 'castle', name: '城堡', emoji: '', cost: 35, blurb: '公主同王子住呢度', layer: 'ground' },
  { id: 'campfire', name: '營火', emoji: '', cost: 9, blurb: '圍埋一齊暖笠笠', layer: 'ground' },
  { id: 'bridge', name: '小橋', emoji: '', cost: 12, blurb: '行過去探朋友', layer: 'ground' },
  { id: 'mailbox', name: '郵箱', emoji: '', cost: 7, blurb: '今日有冇信呀？', layer: 'ground' },
  { id: 'sandbox', name: '沙池', emoji: '', cost: 10, blurb: '砌個沙堡壘', layer: 'ground' },
  { id: 'train', name: '小火車', emoji: '', cost: 18, blurb: '嘟嘟！開車喇', layer: 'ground' },
]

export const HATS = [
  { id: 'bow', name: '蝴蝶結', emoji: '', cost: 5, blurb: '紅卜卜，好醒目' },
  { id: 'party', name: '派對帽', emoji: '', cost: 6, blurb: '日日都似生日' },
  { id: 'straw', name: '草帽', emoji: '', cost: 8, blurb: '去郊遊戴啱晒' },
  { id: 'beanie', name: '冷帽', emoji: '', cost: 8, blurb: '凍凍哋都唔怕' },
  { id: 'flowers', name: '花環', emoji: '', cost: 10, blurb: '香噴噴嘅小花' },
  { id: 'crown', name: '皇冠', emoji: '', cost: 20, blurb: '家園嘅小國王' },
] as const satisfies readonly ShopItem[]

export const SCENES: ShopItem[] = [
  { id: 'day', name: '日頭草地', emoji: '', cost: 0, blurb: '陽光普照嘅家園' },
  { id: 'sunset', name: '黃昏', emoji: '', cost: 10, blurb: '天空變橙色' },
  { id: 'night', name: '星夜', emoji: '', cost: 12, blurb: '滿天星星' },
  { id: 'snow', name: '雪地', emoji: '', cost: 15, blurb: '落緊雪，白茫茫' },
  { id: 'beach', name: '沙灘', emoji: '', cost: 15, blurb: '聽住海浪聲' },
  { id: 'candy', name: '糖果國', emoji: '', cost: 22, blurb: '粉紅色嘅甜夢' },
]

export const DECOR_SPOT: Record<string, { left: string; top: string }> = {
  sun: { left: '8%', top: '8%' },
  moon: { left: '78%', top: '10%' },
  stars: { left: '62%', top: '6%' },
  rainbow: { left: '28%', top: '12%' },
  cloud: { left: '48%', top: '4%' },
  flower: { left: '22%', top: '72%' },
  tree: { left: '6%', top: '52%' },
  mushroom: { left: '72%', top: '70%' },
  house: { left: '68%', top: '48%' },
  fountain: { left: '40%', top: '62%' },
  lantern: { left: '84%', top: '56%' },
  balloon: { left: '16%', top: '42%' },
  pond: { left: '52%', top: '74%' },
  fence: { left: '30%', top: '80%' },
  berry: { left: '86%', top: '64%' },
  kite: { left: '18%', top: '16%' },
  swing: { left: '56%', top: '50%' },
  bench: { left: '36%', top: '66%' },
  bush: { left: '80%', top: '60%' },
  snowman: { left: '10%', top: '62%' },
  pinwheel: { left: '48%', top: '54%' },
  butterfly: { left: '20%', top: '26%' },
  airballoon: { left: '70%', top: '18%' },
  shootingstar: { left: '34%', top: '10%' },
  slide: { left: '26%', top: '58%' },
  picnic: { left: '62%', top: '80%' },
  tent: { left: '14%', top: '66%' },
  castle: { left: '76%', top: '50%' },
  campfire: { left: '44%', top: '78%' },
  bridge: { left: '54%', top: '72%' },
  mailbox: { left: '90%', top: '72%' },
  sandbox: { left: '34%', top: '80%' },
  train: { left: '60%', top: '64%' },
}

export function petById(id: string): ShopItem | undefined {
  return PETS.find((p) => p.id === id)
}

export function decorById(id: string): ShopItem | undefined {
  return DECORS.find((d) => d.id === id)
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}

/** 同時放出上限跟寵物款數：商店加一款，就可以再買多一隻位。 */
export const MAX_PET_SLOTS = PETS.length
export const MAX_YARD_LEVEL = 3
export const SLOT_COST = 50
export const YARD_COSTS = [10, 18, 28] as const

const PET_XS: Record<number, number[]> = {
  1: [50],
  2: [32, 68],
  3: [24, 50, 76],
  4: [18, 39, 61, 82],
  5: [14, 32, 50, 68, 86],
  6: [12, 28, 44, 60, 76, 88],
}

export function isSpot(value: unknown): value is GardenSpot {
  return Boolean(
    value &&
      typeof value === 'object' &&
      typeof (value as GardenSpot).x === 'number' &&
      Number.isFinite((value as GardenSpot).x) &&
      typeof (value as GardenSpot).y === 'number' &&
      Number.isFinite((value as GardenSpot).y),
  )
}

export function defaultDecorSpot(id: string): GardenSpot {
  const spot = DECOR_SPOT[id]
  if (!spot) return { x: 50, y: 70 }
  return { x: Number.parseFloat(spot.left), y: Number.parseFloat(spot.top) }
}

function petRowXs(total: number): number[] {
  const n = Math.max(1, total)
  if (PET_XS[n]) return PET_XS[n]
  if (n === 1) return [50]
  const left = 12
  const right = 88
  return Array.from({ length: n }, (_, i) => left + (i * (right - left)) / (n - 1))
}

export function defaultPetSpot(index: number, total: number): GardenSpot {
  const n = Math.max(1, total)
  const xs = petRowXs(n)
  const x = xs[Math.min(Math.max(0, index), xs.length - 1)] ?? 50
  // 多過 10 隻就分三行企，唔會全部疊埋一條線。
  if (n > 10) return { x, y: 62 + (index % 3) * 11 }
  return { x, y: 74 + (index % 2) * 6 }
}

export function clampSpot(spot: GardenSpot, kind: 'pet' | 'sky' | 'ground', yardLevel = 0): GardenSpot {
  const extra = clamp(yardLevel, 0, MAX_YARD_LEVEL) * 1.4
  if (kind === 'sky') return { x: clamp(spot.x, 8, 92), y: clamp(spot.y, 6, 34 + extra) }
  if (kind === 'pet') return { x: clamp(spot.x, 10, 90), y: clamp(spot.y, 52 - extra, 86) }
  return { x: clamp(spot.x, 8, 92), y: clamp(spot.y, 42 - extra, 88) }
}

function cleanSpots(
  raw: Record<string, GardenSpot> | undefined,
  ids: string[],
  kindFor: (id: string) => 'pet' | 'sky' | 'ground',
  fallback: (id: string, index: number) => GardenSpot,
  yardLevel: number,
): Record<string, GardenSpot> {
  const next: Record<string, GardenSpot> = {}
  for (const [id, spot] of Object.entries(raw ?? {})) {
    if (isSpot(spot)) next[id] = clampSpot(spot, kindFor(id), yardLevel)
  }
  ids.forEach((id, index) => {
    if (!isSpot(next[id])) next[id] = clampSpot(fallback(id, index), kindFor(id), yardLevel)
  })
  return next
}

export function nextSlotCost(slots: number): number | null {
  if (slots < 1 || slots >= MAX_PET_SLOTS) return null
  return SLOT_COST
}

export function nextYardCost(level: number): number | null {
  if (level >= MAX_YARD_LEVEL) return null
  return YARD_COSTS[level] ?? null
}

export function normalizeGarden(garden: Partial<GardenState> | GardenState): GardenState {
  const base = { ...emptyGarden(), ...garden }
  const owned = base.ownedPets.filter(Boolean)
  const fromList = Array.isArray(base.placedPets) ? base.placedPets.filter((id) => owned.includes(id)) : []
  const fallback = base.activePet && owned.includes(base.activePet) ? [base.activePet] : []
  const petSlots = clamp(base.petSlots ?? 2, 2, MAX_PET_SLOTS)
  const placedPets = (fromList.length ? fromList : fallback).slice(0, petSlots)
  const yardLevel = clamp(base.yardLevel ?? 0, 0, MAX_YARD_LEVEL)
  const placedDecor = base.placedDecor.filter((id) => base.ownedDecor.includes(id) && Boolean(decorById(id)))
  const ownedHats = (Array.isArray(base.ownedHats) ? base.ownedHats : []).filter((id) => HATS.some((h) => h.id === id))
  const petHats = Object.fromEntries(
    Object.entries(base.petHats ?? {}).filter(([pet, hat]) => owned.includes(pet) && ownedHats.includes(hat)),
  )
  const ownedScenes = SCENES.filter(
    (s) => s.id === 'day' || (Array.isArray(base.ownedScenes) && base.ownedScenes.includes(s.id)),
  ).map((s) => s.id)
  return {
    ...base,
    ownedHats,
    petHats,
    ownedScenes,
    scene: ownedScenes.includes(base.scene) ? base.scene : 'day',
    clean: Number.isFinite(base.clean) ? clamp(base.clean, 0, 100) : 80,
    lastGift: typeof base.lastGift === 'string' ? base.lastGift : null,
    ownedPets: owned,
    placedPets,
    placedDecor,
    petSlots,
    yardLevel,
    petSpots: cleanSpots(
      base.petSpots,
      placedPets,
      () => 'pet',
      (_id, index) => defaultPetSpot(index, placedPets.length),
      yardLevel,
    ),
    decorSpots: cleanSpots(
      base.decorSpots,
      placedDecor,
      (id) => (decorById(id)?.layer === 'sky' ? 'sky' : 'ground'),
      (id) => defaultDecorSpot(id),
      yardLevel,
    ),
    activePet: placedPets.includes(base.activePet ?? '') ? base.activePet : (placedPets[0] ?? null),
  }
}

export function tickGarden(garden: GardenState, now = Date.now()): GardenState {
  const base = normalizeGarden(garden)
  if (base.placedPets.length === 0) return { ...base, lastTick: now }
  const hours = Math.min(36, Math.max(0, (now - base.lastTick) / 3_600_000))
  if (hours < 0.02) return base
  return {
    ...base,
    hunger: clamp(base.hunger - hours * 7, 0, 100),
    happiness: clamp(base.happiness - hours * 5, 0, 100),
    clean: clamp(base.clean - hours * 4, 0, 100),
    lastTick: now,
  }
}

export const FEED_COST = 1

/** 餵一次零食；星星唔夠就原封不動，唔會變負數。 */
export function feedGarden(
  garden: GardenState,
  stars: number,
  now = Date.now(),
): { garden: GardenState; stars: number } {
  if (stars < FEED_COST) return { garden, stars }
  return {
    stars: stars - FEED_COST,
    garden: {
      ...garden,
      hunger: Math.min(100, garden.hunger + 28),
      happiness: Math.min(100, garden.happiness + 8),
      lastTick: now,
    },
  }
}

type Purse = { garden: GardenState; stars: number }

export const GIFT_STARS = 3

export function dayKey(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
}

/** 每日一次嘅禮物；同一日再撳都唔會多俾。 */
export function claimGift(garden: GardenState, stars: number, today = dayKey()): Purse {
  if (garden.lastGift === today) return { garden, stars }
  return { garden: { ...garden, lastGift: today }, stars: stars + GIFT_STARS }
}

/** 買帽仔或者背景；星星唔夠、買咗、冇呢件貨都原封不動。 */
export function buyLook(garden: GardenState, stars: number, kind: 'hats' | 'scenes', id: string): Purse {
  const item = (kind === 'hats' ? HATS : SCENES).find((x) => x.id === id)
  const owned = kind === 'hats' ? garden.ownedHats : garden.ownedScenes
  if (!item || owned.includes(id) || stars < item.cost) return { garden, stars }
  return {
    stars: stars - item.cost,
    garden:
      kind === 'hats'
        ? { ...garden, ownedHats: [...garden.ownedHats, id] }
        : { ...garden, ownedScenes: [...garden.ownedScenes, id], scene: id },
  }
}

/** 戴緊同一頂就除低，否則換上。 */
export function wearHat(garden: GardenState, pet: string, hat: string): GardenState {
  if (!garden.ownedPets.includes(pet) || !garden.ownedHats.includes(hat)) return garden
  const { [pet]: current, ...rest } = garden.petHats
  return { ...garden, petHats: current === hat ? rest : { ...rest, [pet]: hat } }
}

export function bathePets(garden: GardenState, now = Date.now()): GardenState {
  return { ...garden, clean: 100, happiness: Math.min(100, garden.happiness + 5), lastTick: now }
}

export function playBall(garden: GardenState, now = Date.now()): GardenState {
  return { ...garden, happiness: Math.min(100, garden.happiness + 15), lastTick: now }
}

export function petMood(garden: GardenState): string {
  if (garden.placedPets.length === 0) return '去商店領養一隻寵物啦！'
  if (garden.hunger < 25) return '肚餓喇，想食零食。'
  if (garden.clean < 25) return '身上污糟咗，想沖個涼。'
  if (garden.happiness < 30) return '有啲悶，摸一摸佢啦。'
  if (garden.happiness > 75 && garden.hunger > 60) return '好開心，想同你玩！'
  return '乖乖哋等緊你。'
}
