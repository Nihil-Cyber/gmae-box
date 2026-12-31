import type { PetKind } from '../games/garden/PetSprite'
import type { IconKind } from '../components/IconSprite'
import type { GameId } from '../types'

/** 每款遊戲有一隻「我嘅家園」嘅動物陪玩。字詞遊戲只用題庫冇嘅動物，免得變咗提示。 */
export const GAME_BUDDY: Record<GameId, { pet: PetKind; icon: IconKind; hello: string }> = {
  addsub: { pet: 'dog', icon: 'home-addsub', hello: '一齊數數啦！' },
  muldiv: { pet: 'hamster', icon: 'home-muldiv', hello: '我幫手分瓜子！' },
  olympiad: { pet: 'turtle', icon: 'home-olympiad', hello: '諗真啲先答！' },
  k3math: { pet: 'fox', icon: 'home-k3', hello: '睇圖諗一諗！' },
  sudoku: { pet: 'chick', icon: 'home-sudoku', hello: '慢慢填，唔使急！' },
  smartSudoku: { pet: 'panda', icon: 'home-smart-sudoku', hello: '六隻色，好靚呀！' },
  tents: { pet: 'frog', icon: 'home-tents', hello: '去露營囉！' },
  shapes: { pet: 'penguin', icon: 'home-shapes', hello: '睇清楚兩個圖形！' },
  readchar: { pet: 'panda', icon: 'home-readchar', hello: '一齊認字啦！' },
  vocab: { pet: 'dragon', icon: 'home-vocab', hello: '搵返佢嘅朋友！' },
  english: { pet: 'owl', icon: 'home-english', hello: 'Hello！一齊玩！' },
  radical: { pet: 'pig', icon: 'lit-radical', hello: '拆開個字睇下！' },
  morph: { pet: 'hamster', icon: 'lit-morph', hello: '一齊砌詞語！' },
  sound: { pet: 'rabbit', icon: 'lit-sound', hello: '豎起耳仔聽！' },
  sentence: { pet: 'penguin', icon: 'lit-sentence', hello: '排好隊上車！' },
  find: { pet: 'owl', icon: 'lit-find', hello: '小偵探出動！' },
  memory: { pet: 'rabbit', icon: 'lit-memory', hello: '望實啲圖畫！' },
}
