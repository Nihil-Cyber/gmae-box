import type { BasicDifficulty } from '../types'
import { randInt, shuffle } from './random'

export type Cell = { r: number; c: number }

export type TentPiece = {
  cells: Cell[]
}

export type TentsLevel = {
  size: number
  trees: Cell[]
  rowClues: number[]
  colClues: number[]
  solution: boolean[][]
}

export type TentsIssue = {
  rowOver: boolean[]
  colOver: boolean[]
  tentTouch: boolean[][]
  tooBig: boolean[][]
  treeOver: boolean[][]
}

const ORTHO: Cell[] = [
  { r: -1, c: 0 },
  { r: 1, c: 0 },
  { r: 0, c: -1 },
  { r: 0, c: 1 },
]

export function cellKey(cell: Cell): string {
  return `${cell.r},${cell.c}`
}

export function inBoard(cell: Cell, size: number): boolean {
  return cell.r >= 0 && cell.c >= 0 && cell.r < size && cell.c < size
}

export function addCell(cell: Cell, delta: Cell): Cell {
  return { r: cell.r + delta.r, c: cell.c + delta.c }
}

export function sameCell(a: Cell, b: Cell): boolean {
  return a.r === b.r && a.c === b.c
}

export function orthoAdj(a: Cell, b: Cell): boolean {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1
}

export function aroundAdj(a: Cell, b: Cell): boolean {
  const dr = Math.abs(a.r - b.r)
  const dc = Math.abs(a.c - b.c)
  return dr <= 1 && dc <= 1 && (dr !== 0 || dc !== 0)
}

function blankFlags(size: number): boolean[][] {
  return Array.from({ length: size }, () => Array.from({ length: size }, () => false))
}

export function hasTreeAt(trees: Cell[], cell: Cell): boolean {
  return trees.some((tree) => sameCell(tree, cell))
}

export function orthoOf(cell: Cell, size: number): Cell[] {
  return ORTHO.map((delta) => addCell(cell, delta)).filter((next) => inBoard(next, size))
}

export function tentGroups(grid: boolean[][], size: number): TentPiece[] {
  const seen = new Set<string>()
  const groups: TentPiece[] = []
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!grid[r]![c] || seen.has(cellKey({ r, c }))) continue
      const cells: Cell[] = []
      const queue = [{ r, c }]
      seen.add(cellKey({ r, c }))
      while (queue.length) {
        const cur = queue.pop()!
        cells.push(cur)
        for (const next of orthoOf(cur, size)) {
          const k = cellKey(next)
          if (!grid[next.r]![next.c] || seen.has(k)) continue
          seen.add(k)
          queue.push(next)
        }
      }
      groups.push({ cells })
    }
  }
  return groups
}

function groupsTouch(a: TentPiece, b: TentPiece): boolean {
  return a.cells.some((left) => b.cells.some((right) => aroundAdj(left, right)))
}

function pieceTouchesTree(piece: TentPiece, tree: Cell): boolean {
  return piece.cells.some((cell) => orthoAdj(cell, tree))
}

export function countLine(grid: boolean[][], size: number, kind: 'row' | 'col', index: number): number {
  let n = 0
  for (let i = 0; i < size; i += 1) {
    if (kind === 'row' ? grid[index]![i] : grid[i]![index]) n += 1
  }
  return n
}

export function diagnose(level: TentsLevel, grid: boolean[][]): TentsIssue {
  const { size, trees } = level
  const groups = tentGroups(grid, size)
  const tentTouch = blankFlags(size)
  const tooBig = blankFlags(size)
  const treeOver = blankFlags(size)

  for (const group of groups) {
    if (group.cells.length > 2) {
      for (const cell of group.cells) tooBig[cell.r]![cell.c] = true
    }
  }

  for (let i = 0; i < groups.length; i += 1) {
    for (let j = i + 1; j < groups.length; j += 1) {
      if (!groupsTouch(groups[i]!, groups[j]!)) continue
      for (const cell of [...groups[i]!.cells, ...groups[j]!.cells]) {
        tentTouch[cell.r]![cell.c] = true
      }
    }
  }

  for (const tree of trees) {
    const hits = groups.filter((group) => pieceTouchesTree(group, tree)).length
    if (hits > 1) treeOver[tree.r]![tree.c] = true
  }

  return {
    rowOver: Array.from({ length: size }, (_, r) => countLine(grid, size, 'row', r) > level.rowClues[r]!),
    colOver: Array.from({ length: size }, (_, c) => countLine(grid, size, 'col', c) > level.colClues[c]!),
    tentTouch,
    tooBig,
    treeOver,
  }
}

export function isSolved(level: TentsLevel, grid: boolean[][]): boolean {
  const { size, trees } = level
  const groups = tentGroups(grid, size)
  if (groups.length !== trees.length) return false
  if (groups.some((group) => group.cells.length < 1 || group.cells.length > 2)) return false

  for (let i = 0; i < groups.length; i += 1) {
    for (let j = i + 1; j < groups.length; j += 1) {
      if (groupsTouch(groups[i]!, groups[j]!)) return false
    }
  }

  const used = new Set<number>()
  for (const tree of trees) {
    const hits = groups
      .map((group, i) => (pieceTouchesTree(group, tree) ? i : -1))
      .filter((i) => i >= 0)
    if (hits.length !== 1) return false
    used.add(hits[0]!)
  }
  if (used.size !== groups.length) return false

  for (let i = 0; i < size; i += 1) {
    if (countLine(grid, size, 'row', i) !== level.rowClues[i]) return false
    if (countLine(grid, size, 'col', i) !== level.colClues[i]) return false
  }
  return true
}

/** 數有幾多個唔同擺法過到關，數到 limit 就停。 */
export function countTentSolutions(level: TentsLevel, limit = 2): number {
  const { size, trees } = level
  const grid = blankFlags(size)
  const rows = [...level.rowClues]
  const cols = [...level.colClues]
  let found = 0

  const search = (index: number): void => {
    if (found >= limit) return
    const r = Math.floor(index / size)
    const c = index % size
    // 啱啱行完一行，嗰行格數一定要用晒。
    if (c === 0 && r > 0 && rows[r - 1] !== 0) return
    if (r === size) {
      if (isSolved(level, grid)) found += 1
      return
    }
    // 斜角有帳幕就一定犯規，唔使再試落去。
    const diagonal = r > 0 && (grid[r - 1]![c - 1] || grid[r - 1]![c + 1])
    if (rows[r]! > 0 && cols[c]! > 0 && !diagonal && !hasTreeAt(trees, { r, c })) {
      grid[r]![c] = true
      rows[r]! -= 1
      cols[c]! -= 1
      search(index + 1)
      grid[r]![c] = false
      rows[r]! += 1
      cols[c]! += 1
    }
    search(index + 1)
  }

  search(0)
  return found
}

function cellSet(cells: Cell[]): Set<string> {
  return new Set(cells.map(cellKey))
}

function eightBlocked(cell: Cell, tentCells: Set<string>, size: number): boolean {
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue
      const next = { r: cell.r + dr, c: cell.c + dc }
      if (inBoard(next, size) && tentCells.has(cellKey(next))) return true
    }
  }
  return false
}

function touchesOtherTree(cell: Cell, trees: Cell[], owner: Cell): boolean {
  return trees.some((tree) => !sameCell(tree, owner) && orthoAdj(cell, tree))
}

function tryBuild(
  size: number,
  treeCount: number,
  doubleChance: number,
  maxClue: number,
): TentsLevel | undefined {
  const all: Cell[] = []
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) all.push({ r, c })
  }

  const trees: Cell[] = []
  for (const cell of shuffle(all)) {
    if (trees.length >= treeCount) break
    if (trees.some((tree) => orthoAdj(tree, cell))) continue
    trees.push(cell)
  }
  if (trees.length < treeCount) return undefined

  const treeKeys = cellSet(trees)
  const tentCells = new Set<string>()
  const pieces: TentPiece[] = []

  for (const tree of shuffle(trees)) {
    const neighbors = shuffle(
      orthoOf(tree, size).filter((cell) => !treeKeys.has(cellKey(cell))),
    )
    let placed: Cell[] | undefined

    if (Math.random() < doubleChance) {
      for (const first of neighbors) {
        if (tentCells.has(cellKey(first))) continue
        if (eightBlocked(first, tentCells, size)) continue
        if (touchesOtherTree(first, trees, tree)) continue
        for (const second of shuffle(orthoOf(first, size))) {
          if (sameCell(second, first) || treeKeys.has(cellKey(second))) continue
          if (tentCells.has(cellKey(second))) continue
          if (eightBlocked(second, tentCells, size)) continue
          if (touchesOtherTree(second, trees, tree)) continue
          placed = [first, second]
          break
        }
        if (placed) break
      }
    }

    if (!placed) {
      for (const first of neighbors) {
        if (tentCells.has(cellKey(first))) continue
        if (eightBlocked(first, tentCells, size)) continue
        if (touchesOtherTree(first, trees, tree)) continue
        placed = [first]
        break
      }
    }

    if (!placed) return undefined
    for (const cell of placed) tentCells.add(cellKey(cell))
    pieces.push({ cells: placed })
  }

  const solution = blankFlags(size)
  for (const key of tentCells) {
    const [r, c] = key.split(',').map(Number)
    solution[r!]![c!] = true
  }

  const rowClues = Array.from({ length: size }, (_, r) => countLine(solution, size, 'row', r))
  const colClues = Array.from({ length: size }, (_, c) => countLine(solution, size, 'col', c))
  if (rowClues.some((n) => n > maxClue) || colClues.some((n) => n > maxClue)) return undefined

  const level = { size, trees, rowClues, colClues, solution }
  if (!isSolved(level, solution)) return undefined
  return level
}

export function fallback(difficulty: BasicDifficulty): TentsLevel {
  if (difficulty === 'hard') {
    const trees = [
      { r: 0, c: 1 },
      { r: 1, c: 3 },
      { r: 3, c: 1 },
      { r: 4, c: 5 },
      { r: 5, c: 0 },
    ]
    const solution = blankFlags(6)
    for (const cell of [
      { r: 0, c: 0 },
      { r: 0, c: 3 },
      { r: 2, c: 1 },
      { r: 2, c: 2 },
      { r: 4, c: 4 },
      { r: 5, c: 1 },
    ]) {
      solution[cell.r]![cell.c] = true
    }
    return {
      size: 6,
      trees,
      rowClues: [2, 0, 2, 0, 1, 1],
      colClues: [1, 2, 1, 1, 1, 0],
      solution,
    }
  }
  if (difficulty === 'medium') {
    const trees = [
      { r: 0, c: 1 },
      { r: 2, c: 0 },
      { r: 4, c: 3 },
    ]
    const solution = blankFlags(5)
    for (const cell of [
      { r: 0, c: 0 },
      { r: 2, c: 1 },
      { r: 3, c: 4 },
      { r: 4, c: 4 },
    ]) {
      solution[cell.r]![cell.c] = true
    }
    return {
      size: 5,
      trees,
      rowClues: [1, 0, 1, 1, 1],
      colClues: [1, 1, 0, 0, 2],
      solution,
    }
  }
  const trees = [
    { r: 0, c: 1 },
    { r: 2, c: 3 },
  ]
  const solution = blankFlags(4)
  solution[0]![0] = true
  solution[2]![2] = true
  return {
    size: 4,
    trees,
    rowClues: [1, 0, 1, 0],
    colClues: [1, 0, 1, 0],
    solution,
  }
}

export function generateTents(difficulty: BasicDifficulty): TentsLevel {
  const size = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6
  const treeCount =
    difficulty === 'easy' ? randInt(2, 3) : difficulty === 'medium' ? randInt(3, 4) : randInt(4, 6)
  const doubleChance = difficulty === 'easy' ? 0.2 : difficulty === 'medium' ? 0.4 : 0.55
  const maxClue = difficulty === 'easy' ? 2 : 3
  for (let i = 0; i < 160; i += 1) {
    const level = tryBuild(size, treeCount, doubleChance, maxClue)
    // 多過一個解嘅話，提示會收走其實擺啱嘅帳幕。
    if (level && countTentSolutions(level) === 1) return level
  }
  return fallback(difficulty)
}

export function hintCell(
  level: TentsLevel,
  grid: boolean[][],
): { r: number; c: number; tent: boolean } | undefined {
  const { size, solution } = level
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (grid[r]![c] && !solution[r]![c]) return { r, c, tent: false }
    }
  }
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!grid[r]![c] && solution[r]![c]) return { r, c, tent: true }
    }
  }
  return undefined
}

export function emptyGrid(size: number): boolean[][] {
  return blankFlags(size)
}
