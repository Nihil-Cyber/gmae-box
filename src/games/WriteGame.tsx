import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { BasicDifficulty } from '../types'
import { DifficultyPicker } from '../components/DifficultyPicker'
import { IconSprite, StarMark } from '../components/IconSprite'
import { playCorrect, playWin, playWrong, unlockAudio } from '../lib/audio'
import { shuffle } from '../lib/random'
import { speak, stopSpeaking } from '../lib/speech'
import { WRITE_ITEMS, traceResult, traceScore, type WriteItem } from '../lib/writing'
import './literacy.css'

const ROUND = 5
const SIZE = 300
const GRID = 75
const PEN = 16
const FONT = '240px "BiauKai", "BiauKaiTC", "Kaiti TC", "DFKai-SB", "KaiTi", "Noto Sans TC", sans-serif'

const HINTS: Record<BasicDifficulty, string> = {
  easy: '筆畫少嘅字',
  medium: '左右同上下結構',
  hard: '筆畫多啲嘅字',
}

const MESSAGES = {
  ok: '描得好齊！而家試下唔睇，自己寫。',
  missing: '仲有筆畫未描到，望清楚灰色字。',
  stray: '有啲寫出咗界，慢慢跟住灰色字描。',
}

type Point = { x: number; y: number }
type Stroke = Point[]

function drawChar(ctx: CanvasRenderingContext2D, char: string, color: string) {
  ctx.font = FONT
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = color
  const box = ctx.measureText(char)
  const y = SIZE / 2 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2
  ctx.fillText(char, SIZE / 2, y)
}

function drawStrokes(ctx: CanvasRenderingContext2D, strokes: Stroke[], color: string) {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = PEN
  ctx.strokeStyle = color
  for (const stroke of strokes) {
    const [first, ...rest] = stroke
    if (!first) continue
    ctx.beginPath()
    ctx.moveTo(first.x, first.y)
    // 一點都要見到，所以至少畫返同一點。
    for (const p of rest.length ? rest : [first]) ctx.lineTo(p.x, p.y)
    ctx.stroke()
  }
}

function mask(paint: (ctx: CanvasRenderingContext2D) => void): boolean[] {
  const canvas = document.createElement('canvas')
  canvas.width = GRID
  canvas.height = GRID
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.scale(GRID / SIZE, GRID / SIZE)
  paint(ctx)
  const { data } = ctx.getImageData(0, 0, GRID, GRID)
  return Array.from({ length: GRID * GRID }, (_, i) => data[i * 4 + 3]! > 100)
}

type Props = {
  muted: boolean
  playerName: string
  onBack: () => void
  onChar: () => void
}

export function WriteGame({ muted, playerName, onBack, onChar }: Props) {
  const [phase, setPhase] = useState<'setup' | 'trace' | 'recall' | 'compare' | 'done'>('setup')
  const [difficulty, setDifficulty] = useState<BasicDifficulty>('easy')
  const [items, setItems] = useState<WriteItem[]>([])
  const [index, setIndex] = useState(0)
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [message, setMessage] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef<number | null>(null)
  const item = items[index]
  const writing = phase === 'trace' || phase === 'recall'

  useEffect(() => stopSpeaking, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !item) return
    const ratio = window.devicePixelRatio || 1
    canvas.width = SIZE * ratio
    canvas.height = SIZE * ratio
    ctx.scale(ratio, ratio)
    ctx.strokeStyle = '#e7b9a8'
    ctx.lineWidth = 1.5
    ctx.setLineDash([8, 8])
    ctx.beginPath()
    ctx.moveTo(SIZE / 2, 0)
    ctx.lineTo(SIZE / 2, SIZE)
    ctx.moveTo(0, SIZE / 2)
    ctx.lineTo(SIZE, SIZE / 2)
    ctx.stroke()
    ctx.setLineDash([])
    if (phase === 'trace') drawChar(ctx, item.char, '#d9cdb8')
    if (phase === 'compare') drawChar(ctx, item.char, '#9ed8bf')
    drawStrokes(ctx, strokes, phase === 'compare' ? 'rgb(43 33 24 / 65%)' : '#2b2118')
  }, [item, phase, strokes])

  function at(event: PointerEvent<HTMLCanvasElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * SIZE,
      y: ((event.clientY - rect.top) / rect.height) * SIZE,
    }
  }

  function clear() {
    setStrokes([])
    setMessage('')
  }

  function start() {
    unlockAudio()
    setItems(shuffle(WRITE_ITEMS[difficulty]).slice(0, ROUND))
    setIndex(0)
    clear()
    setPhase('trace')
  }

  function checkTrace() {
    if (!item) return
    const result = traceResult(
      traceScore(
        mask((ctx) => drawChar(ctx, item.char, '#000')),
        mask((ctx) => drawStrokes(ctx, strokes, '#000')),
        GRID,
      ),
    )
    if (result === 'ok') {
      if (!muted) playCorrect()
      setStrokes([])
      setPhase('recall')
    } else if (!muted) playWrong()
    setMessage(MESSAGES[result])
  }

  function finishChar() {
    onChar()
    clear()
    if (index + 1 >= items.length) {
      if (!muted) playWin()
      setPhase('done')
      return
    }
    if (!muted) playCorrect()
    setIndex(index + 1)
    setPhase('trace')
  }

  return (
    <section>
      <div className="shell-head">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="返回">
          <IconSprite kind="icon-back" size={26} />
        </button>
        <h2>寫字練習</h2>
      </div>

      {phase === 'setup' && (
        <>
          <p className="prompt">先跟住灰色字描，再收起佢，自己默寫一次。每次 {ROUND} 個字。</p>
          <DifficultyPicker value={difficulty} onChange={setDifficulty} hints={HINTS} />
          <button type="button" className="primary" onClick={start}>
            開始寫字
          </button>
        </>
      )}

      {item && phase !== 'setup' && phase !== 'done' && (
        <div className="write-box">
          <p className="rules">
            第 {index + 1} / {items.length} 個字 ·{' '}
            {phase === 'trace' ? '跟住描' : phase === 'recall' ? '自己默寫' : '對一對'}
          </p>
          <p className="prompt">
            {phase === 'recall' ? `寫出「${item.word.replace(item.char, '□')}」缺咗嗰個字` : `「${item.word}」嘅「${item.char}」`}
          </p>
          <button type="button" className="speak-btn" onClick={() => speak(`${item.word}嘅${item.char}`)}>
            <IconSprite kind="icon-sound" size={18} /> 讀出嚟
          </button>
          <canvas
            ref={canvasRef}
            className="write-canvas"
            aria-label={phase === 'recall' ? '默寫格' : `寫字格：${item.char}`}
            onPointerDown={(event) => {
              if (!writing || pointer.current !== null) return
              pointer.current = event.pointerId
              event.currentTarget.setPointerCapture(event.pointerId)
              const p = at(event)
              setStrokes((cur) => [...cur, [p]])
            }}
            onPointerMove={(event) => {
              if (pointer.current !== event.pointerId) return
              const p = at(event)
              setStrokes((cur) => [...cur.slice(0, -1), [...(cur[cur.length - 1] ?? []), p]])
            }}
            onPointerUp={() => {
              pointer.current = null
            }}
            onPointerCancel={() => {
              pointer.current = null
            }}
          />
          <p className="write-tip" role="status">
            {message || (phase === 'compare' ? '綠色係範字。每個部件都寫齊未？' : phase === 'trace' ? item.tip : '諗下個字有咩部件。')}
          </p>

          {writing && (
            <>
              <div className="actions">
                <button
                  type="button"
                  className="ghost"
                  disabled={!strokes.length}
                  onClick={() => setStrokes((cur) => cur.slice(0, -1))}
                >
                  擦一筆
                </button>
                <button type="button" className="ghost" disabled={!strokes.length} onClick={clear}>
                  重新寫
                </button>
              </div>
              <button
                type="button"
                className="primary"
                disabled={!strokes.length}
                onClick={() => {
                  if (phase === 'trace') checkTrace()
                  else {
                    setMessage('')
                    setPhase('compare')
                  }
                }}
              >
                寫好喇
              </button>
              {phase === 'recall' && (
                <button
                  type="button"
                  className="peek-btn"
                  onClick={() => {
                    clear()
                    setPhase('trace')
                  }}
                >
                  唔記得？再描一次
                </button>
              )}
            </>
          )}
          {phase === 'compare' && (
            <div className="actions">
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  clear()
                  setPhase('recall')
                }}
              >
                再寫一次
              </button>
              <button type="button" className="primary" style={{ marginTop: 0 }} onClick={finishChar}>
                寫啱喇
              </button>
            </div>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="result">
          <h2>寫好 {items.length} 個字喇！好叻啊 {playerName}！</h2>
          <p className="big">
            <StarMark size={28} /> +{items.length}
          </p>
          <div className="actions">
            <button type="button" className="ghost" onClick={onBack}>
              返加油站
            </button>
            <button type="button" className="primary" style={{ marginTop: 0 }} onClick={start}>
              再寫五個
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
