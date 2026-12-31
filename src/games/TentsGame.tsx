import { Fragment, useMemo, useRef, useState } from 'react'
import type { BasicDifficulty } from '../types'
import { DIFFICULTY_LABEL } from '../types'
import {
  countLine,
  diagnose,
  emptyGrid,
  generateTents,
  hasTreeAt,
  hintCell,
  isSolved,
  tentGroups,
  type TentsLevel,
} from '../lib/tents'
import { playCorrect, playTap, playWin, playWrong, unlockAudio } from '../lib/audio'
import { BuddyScene } from '../components/Buddy'
import { Confetti } from '../components/Confetti'
import { DifficultyPicker } from '../components/DifficultyPicker'
import { IconSprite, StarMark } from '../components/IconSprite'

const HINTS: Record<BasicDifficulty, string> = {
  easy: '4 × 4 草地，兩至三棵樹，多數單帳幕',
  medium: '5 × 5，開始有雙帳幕',
  hard: '6 × 6，樹多、雙帳幕多',
}

function starBonus(difficulty: BasicDifficulty): number {
  if (difficulty === 'hard') return 5
  if (difficulty === 'medium') return 4
  return 3
}

function TreeMark() {
  return (
    <svg viewBox="0 0 64 64" className="tents-mark" aria-hidden="true">
      <ellipse cx="32" cy="59" rx="16" ry="4" fill="#2B2118" opacity="0.18" />
      <rect x="27" y="42" width="10" height="17" rx="3" fill="#9C6B45" />
      <g fill="#2F7A4A">
        <circle cx="19" cy="34" r="13" />
        <circle cx="45" cy="34" r="13" />
        <circle cx="32" cy="24" r="17" />
      </g>
      <g fill="#6CCB7E">
        <circle cx="19" cy="31" r="13" />
        <circle cx="45" cy="31" r="13" />
        <circle cx="32" cy="21" r="17" />
        <ellipse cx="32" cy="35" rx="18" ry="9" />
      </g>
      <ellipse cx="24" cy="11" rx="6" ry="3" fill="#FFFFFF" opacity="0.45" transform="rotate(-30 24 11)" />
      <g fill="#2B2118">
        <ellipse cx="25" cy="28" rx="2.4" ry="3.2" />
        <ellipse cx="39" cy="28" rx="2.4" ry="3.2" />
      </g>
      <path d="M28.5 33 Q32 37 35.5 33" stroke="#2B2118" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="19" cy="33" rx="3" ry="2" fill="#F29A7A" opacity="0.8" />
      <ellipse cx="45" cy="33" rx="3" ry="2" fill="#F29A7A" opacity="0.8" />
    </svg>
  )
}

function TentMark() {
  return (
    <svg viewBox="0 0 64 64" className="tents-mark pop" aria-hidden="true">
      <ellipse cx="32" cy="57" rx="27" ry="4" fill="#2B2118" opacity="0.16" />
      <path d="M32 14 V4" stroke="#7A5A3E" strokeWidth="3" strokeLinecap="round" />
      <path d="M33 3 L46 7.5 L33 12 Z" fill="#2B78B5" />
      <path d="M6 54 L32 13 L58 54 Z" fill="#E24C3B" stroke="#E24C3B" strokeWidth="4" strokeLinejoin="round" />
      <path d="M32 13 L20 54 H44 Z" fill="#FFFDF8" />
      <path d="M32 26 L23 54 H41 Z" fill="#5A3A28" />
      <circle cx="32" cy="46" r="7.5" fill="#F7C948" />
      <circle cx="29.2" cy="45" r="1.3" fill="#2B2118" />
      <circle cx="34.8" cy="45" r="1.3" fill="#2B2118" />
      <path d="M30.6 47.6 H33.4 L32 49.8 Z" fill="#E8783E" />
    </svg>
  )
}

type Props = {
  muted: boolean
  playerName: string
  onBack: () => void
  onWin: (bonus: number) => void
}

export function TentsGame({ muted, playerName, onBack, onWin }: Props) {
  const [phase, setPhase] = useState<'setup' | 'play' | 'win'>('setup')
  const [difficulty, setDifficulty] = useState<BasicDifficulty>('easy')
  const [level, setLevel] = useState<TentsLevel | null>(null)
  const [grid, setGrid] = useState<boolean[][]>(() => emptyGrid(4))
  const [message, setMessage] = useState('')
  const wonRef = useRef(false)

  const issues = useMemo(() => (level ? diagnose(level, grid) : null), [level, grid])
  const pieces = useMemo(() => (level ? tentGroups(grid, level.size) : []), [level, grid])

  function beep(kind: 'tap' | 'ok' | 'bad' | 'win') {
    if (muted) return
    unlockAudio()
    if (kind === 'tap') playTap()
    if (kind === 'ok') playCorrect()
    if (kind === 'bad') playWrong()
    if (kind === 'win') playWin()
  }

  function deal(nextDifficulty = difficulty) {
    const next = generateTents(nextDifficulty)
    wonRef.current = false
    setLevel(next)
    setGrid(emptyGrid(next.size))
    setMessage('')
    setPhase('play')
  }

  function finishWin() {
    if (wonRef.current) return
    wonRef.current = true
    setPhase('win')
    beep('win')
    onWin(starBonus(difficulty))
  }

  function toggle(r: number, c: number) {
    if (!level || phase !== 'play') return
    if (hasTreeAt(level.trees, { r, c })) return
    const next = grid.map((row) => [...row])
    next[r]![c] = !next[r]![c]
    setGrid(next)
    beep('tap')
    if (isSolved(level, next)) finishWin()
  }

  function hint() {
    if (!level) return
    const spot = hintCell(level, grid)
    if (!spot) {
      setMessage('而家冇提示喇。')
      return
    }
    const next = grid.map((row) => [...row])
    next[spot.r]![spot.c] = spot.tent
    setGrid(next)
    setMessage(spot.tent ? '提示：幫你放咗一個帳幕格' : '提示：呢格唔應該有帳幕')
    beep('ok')
    if (isSolved(level, next)) finishWin()
  }

  function check() {
    if (!level) return
    if (isSolved(level, grid)) {
      finishWin()
      return
    }
    const over = issues && (issues.rowOver.some(Boolean) || issues.colOver.some(Boolean))
    const touch = issues && issues.tentTouch.flat().some(Boolean)
    const big = issues && issues.tooBig.flat().some(Boolean)
    const treeOver = issues && issues.treeOver.flat().some(Boolean)
    if (over) setMessage('有一行或者一列嘅帳幕格數多咗。')
    else if (touch) setMessage('帳幕同帳幕挨得太近，連斜角都不得。')
    else if (big) setMessage('一個帳幕最多兩格。')
    else if (treeOver) setMessage('一棵樹只能配一個帳幕。')
    else if (pieces.length !== level.trees.length) {
      setMessage(`而家 ${level.trees.length} 棵樹、${pieces.length} 個帳幕，要一一對應。`)
    } else setMessage('行列格數或者樹同帳幕嘅配對未啱，再睇睇。')
    beep('bad')
  }

  return (
    <section>
      <Confetti show={phase === 'win'} />
      <div className="shell-head">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="返回">
          <IconSprite kind="icon-back" size={26} />
        </button>
        <h2>樹同帳幕</h2>
      </div>

      {phase === 'setup' && (
        <>
          <BuddyScene game="tents" />
          <p className="prompt">一棵樹配一個帳幕。帳幕可以係 1 格或者 2 格，但彼此唔可以挨住（連斜角都不得）。每行每列嘅格數要啱燈號。</p>
          <DifficultyPicker value={difficulty} onChange={setDifficulty} hints={HINTS} />
          <button type="button" className="primary" onClick={() => deal()}>
            開始遊戲
          </button>
        </>
      )}

      {level && (phase === 'play' || phase === 'win') && (
        <div className="tents-wrap">
          <p className="rules">
            {DIFFICULTY_LABEL[difficulty]} · 樹 {level.trees.length} · 帳幕 {pieces.length}
          </p>
          <div
            className="tents-board"
            style={{ gridTemplateColumns: `2.2rem repeat(${level.size}, minmax(40px, 1fr))` }}
          >
            <span />
            {level.colClues.map((n, c) => (
              <span
                key={`c-${c}`}
                className={`tents-clue ${issues?.colOver[c] ? 'over' : countLine(grid, level.size, 'col', c) === n ? 'ok' : ''}`}
              >
                {n}
              </span>
            ))}
            {grid.map((row, r) => (
              <Fragment key={`row-${r}`}>
                <span
                  className={`tents-clue ${issues?.rowOver[r] ? 'over' : countLine(grid, level.size, 'row', r) === level.rowClues[r] ? 'ok' : ''}`}
                >
                  {level.rowClues[r]}
                </span>
                {row.map((tent, c) => {
                  const tree = hasTreeAt(level.trees, { r, c })
                  const bad = Boolean(
                    issues?.tentTouch[r]![c] || issues?.tooBig[r]![c] || issues?.treeOver[r]![c],
                  )
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      className={[
                        'tents-cell',
                        (r + c) % 2 ? 'alt' : '',
                        tree ? 'tree' : '',
                        tent ? 'tent' : '',
                        bad ? 'bad' : '',
                      ].join(' ')}
                      disabled={phase !== 'play' || tree}
                      aria-label={tree ? '樹' : tent ? '帳幕' : '草地'}
                      onClick={() => toggle(r, c)}
                    >
                      {tree ? <TreeMark /> : tent ? <TentMark /> : ''}
                    </button>
                  )
                })}
              </Fragment>
            ))}
          </div>

          {phase === 'play' && (
            <>
              <p className="rules">
                {message || '撳草地放帳幕，再撳就收返。雙帳幕就連住兩格。'}
              </p>
              <div className="actions">
                <button type="button" className="ghost" onClick={hint}>
                  提示
                </button>
                <button type="button" className="ghost" onClick={check}>
                  檢查
                </button>
              </div>
              <button type="button" className="primary" onClick={() => deal()}>
                換一題
              </button>
            </>
          )}

          {phase === 'win' && (
            <div className="result" style={{ marginTop: 18, width: '100%' }}>
              <BuddyScene game="tents" won line="多謝你陪我玩！" />
              <h2>營地租滿喇！好叻啊 {playerName}！</h2>
              <p className="big">
                <StarMark size={28} /> +{starBonus(difficulty)}
              </p>
              <div className="actions">
                <button type="button" className="ghost" onClick={onBack}>
                  返主頁
                </button>
                <button
                  type="button"
                  className="primary"
                  style={{ marginTop: 0 }}
                  onClick={() => deal()}
                >
                  再嚟一局
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
