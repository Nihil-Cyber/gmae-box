import type { ShapeKind } from '../../types'

export type Gem = 'green' | 'gold' | 'purple' | 'red'

/** 細圖：選項同一行行嘅圖案都用。 */
export type K3Art =
  | { t: 'shape'; shape: ShapeKind; color: string }
  | { t: 'pic'; id: string; shadow?: boolean }
  | { t: 'dots'; color: string; n: number }
  | { t: 'gem'; gem: Gem }
  | { t: 'lines'; a: number; b: number }
  | { t: 'view'; cols: number[] }
  | { t: 'overlay'; shapes: ShapeKind[] }

export type SceneShape = { s: ShapeKind | 'block'; c: string; x: number; y: number; w: number; h: number }

export type Maze = {
  size: number
  /** 每格打通咗嘅鄰格編號。 */
  open: number[][]
  start: number
  exits: { cell: number; pic: string }[]
}

/** 題目大圖。 */
export type K3Figure =
  | { f: 'numbers'; values: (number | null)[] }
  | { f: 'row'; items: (K3Art | null)[]; join?: string }
  | { f: 'groups'; rows: { pic: string; n: number }[] }
  | { f: 'scene'; shapes: SceneShape[] }
  | { f: 'ropes'; waves: number[] }
  | { f: 'outfits'; tops: { color: string; star: boolean }[]; shoes: string[] }
  | { f: 'grid'; cells: [number, number][] }
  | { f: 'queue'; front: number; back: number }
  | { f: 'cubes'; h: number[][]; arrow?: boolean }
  | { f: 'ring'; full: string[]; turned: (string | null)[]; ask: number }
  | { f: 'code'; samples: { on: number[]; n: number }[]; ask: number[] }
  | { f: 'balance'; scales: { l: K3Art[]; r: K3Art[]; tip: 'l' | 'r' | '=' }[] }
  | { f: 'clock'; h: number; m: number }
  | { f: 'measure'; from: number; to: number }
  | { f: 'maze'; maze: Maze }
