import { describe, expect, it } from 'vitest'
import {
  countTentSolutions,
  diagnose,
  fallback,
  generateTents,
  hintCell,
  isSolved,
  tentGroups,
} from './tents'

describe('tents puzzle', () => {
  it('treats two orthogonal tent cells as one double tent', () => {
    const grid = [
      [true, true, false],
      [false, false, false],
      [false, false, true],
    ]
    expect(tentGroups(grid, 3)).toHaveLength(2)
    expect(tentGroups(grid, 3)[0]?.cells).toHaveLength(2)
  })

  it('accepts a valid 1-tree single tent', () => {
    const level = {
      size: 3,
      trees: [{ r: 1, c: 1 }],
      rowClues: [1, 0, 0],
      colClues: [0, 1, 0],
      solution: [
        [false, true, false],
        [false, false, false],
        [false, false, false],
      ],
    }
    expect(isSolved(level, level.solution)).toBe(true)
  })

  it('rejects tents that touch even on a diagonal', () => {
    const level = {
      size: 3,
      trees: [
        { r: 0, c: 0 },
        { r: 2, c: 2 },
      ],
      rowClues: [1, 0, 1],
      colClues: [0, 2, 0],
      solution: [
        [false, true, false],
        [false, false, false],
        [false, true, false],
      ],
    }
    const grid = [
      [false, true, false],
      [false, false, true],
      [false, false, false],
    ]
    const issues = diagnose(level, grid)
    expect(issues.tentTouch[0]![1]).toBe(true)
    expect(isSolved(level, grid)).toBe(false)
  })

  it('generates a solvable puzzle for each difficulty', () => {
    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      for (let i = 0; i < 16; i += 1) {
        const level = generateTents(difficulty)
        expect(level.trees.length).toBeGreaterThan(0)
        expect(isSolved(level, level.solution)).toBe(true)
        expect(level.rowClues.every((n) => n <= 3)).toBe(true)
        expect(level.colClues.every((n) => n <= 3)).toBe(true)
      }
    }
  })

  it('hints by clearing a wrong tent first', () => {
    const level = generateTents('easy')
    const grid = level.solution.map((row) => row.map((on) => on))
    let extra: { r: number; c: number } | undefined
    for (let r = 0; r < level.size && !extra; r += 1) {
      for (let c = 0; c < level.size; c += 1) {
        if (!grid[r]![c] && !level.trees.some((tree) => tree.r === r && tree.c === c)) {
          extra = { r, c }
          grid[r]![c] = true
          break
        }
      }
    }
    expect(extra).toBeDefined()
    expect(hintCell(level, grid)).toEqual({ r: extra!.r, c: extra!.c, tent: false })
  })

  it('counts both ways when a puzzle is ambiguous', () => {
    const level = {
      size: 3,
      trees: [
        { r: 0, c: 1 },
        { r: 2, c: 1 },
      ],
      rowClues: [1, 0, 1],
      colClues: [1, 0, 1],
      solution: [
        [true, false, false],
        [false, false, false],
        [false, false, true],
      ],
    }
    expect(countTentSolutions(level, 9)).toBe(2)
  })

  it('only deals puzzles with exactly one solution', () => {
    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      expect(countTentSolutions(fallback(difficulty))).toBe(1)
      for (let i = 0; i < 300; i += 1) {
        expect(countTentSolutions(generateTents(difficulty))).toBe(1)
      }
    }
  })
})
