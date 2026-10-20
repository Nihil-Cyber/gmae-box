import { describe, expect, it } from 'vitest'
import { findHint, type Grid } from './sudoku'

const solution: Grid = [
  [1, 2, 3, 4],
  [3, 4, 1, 2],
  [2, 3, 4, 1],
  [4, 1, 2, 3],
]

describe('findHint', () => {
  it('fills the first empty cell when nothing is wrong', () => {
    const grid: Grid = [
      [1, 2, 0, 4],
      [3, 4, 1, 2],
      [2, 3, 4, 1],
      [4, 1, 2, 3],
    ]
    expect(findHint(grid, solution)).toEqual({ r: 0, c: 2, n: 3, kind: 'empty' })
  })

  it('corrects a wrong cell before filling empties', () => {
    const grid: Grid = [
      [1, 2, 4, 4],
      [3, 0, 1, 2],
      [2, 3, 4, 1],
      [4, 1, 2, 3],
    ]
    expect(findHint(grid, solution)).toEqual({ r: 0, c: 2, n: 3, kind: 'wrong' })
  })

  it('still fixes a full grid that has a wrong cell', () => {
    const grid = solution.map((row) => [...row])
    grid[3]![3] = 2
    expect(findHint(grid, solution)).toEqual({ r: 3, c: 3, n: 3, kind: 'wrong' })
  })

  it('returns null on a completed matching grid', () => {
    expect(findHint(solution, solution)).toBeNull()
  })
})
