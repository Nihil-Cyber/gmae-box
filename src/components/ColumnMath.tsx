import { useEffect, useState } from 'react'
import type { ColumnOp } from '../types'
import { NumberPad } from './NumberPad'
import { IconSprite } from './IconSprite'
import { bumpCarry, markAt, placeCoach, typedFromOnes } from '../lib/column'
import { LongDivision } from './LongDivision'

type Props = {
  a: number
  b: number
  op: ColumnOp
  expected: number
  disabled?: boolean
  revealed?: boolean
  onSubmit: (value: string) => void
  onDigit?: () => void
  onMistake?: () => void
}

function padCells(n: number, width: number): string[] {
  return String(n).padStart(width, ' ').split('')
}

function displayOp(op: ColumnOp): string {
  if (op === '-') return '−'
  return op
}

function speakCoach(text: string) {
  if (!window.speechSynthesis || !text) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = 'zh-HK'
  utter.rate = 0.85
  window.speechSynthesis.speak(utter)
}

export function ColumnMath({
  a,
  b,
  op,
  expected,
  disabled = false,
  revealed = false,
  onSubmit,
  onDigit,
  onMistake,
}: Props) {
  const width = Math.max(String(a).length, String(b).length, String(expected).length)
  const need = String(expected).length
  const [onesFirst, setOnesFirst] = useState('')
  const [marks, setMarks] = useState<Record<number, number>>({})
  const [markPlace, setMarkPlace] = useState<number | null>(null)

  useEffect(() => {
    setOnesFirst('')
    setMarks({})
    setMarkPlace(null)
  }, [a, b, op, expected])

  if (op === '÷') {
    return (
      <LongDivision
        dividend={a}
        divisor={b}
        expected={expected}
        disabled={disabled}
        revealed={revealed}
        onSubmit={onSubmit}
        onDigit={onDigit}
        onMistake={onMistake}
      />
    )
  }

  const place = onesFirst.length
  const activePlace = revealed || place >= need ? -1 : place
  const showMarks = Array.from({ length: width }, (_, i) =>
    markAt(op, a, b, width - 1 - i),
  ).some(Boolean)
  const nudgePlace = activePlace >= 0 ? activePlace + 1 : -1
  const carryTarget =
    markPlace ?? (nudgePlace >= 0 && markAt(op, a, b, nudgePlace) ? nudgePlace : null)
  const aCells = padCells(a, width)
  const bCells = padCells(b, width)
  const answerShown = revealed ? String(expected).padStart(width, ' ') : null
  const coach = revealed ? null : placeCoach(op, a, b, place, need)

  function writeCarry(digit: number) {
    if (carryTarget == null) return
    setMarks((cur) => ({ ...cur, [carryTarget]: digit }))
    setMarkPlace(carryTarget)
    onDigit?.()
  }

  return (
    <div className="column-math">
      <div
        className="column-grid"
        style={{ gridTemplateColumns: `2.2rem repeat(${width}, 2.4rem)` }}
      >
        {showMarks && (
          <>
            <span className="column-label" aria-hidden="true">
              {op === '-' ? '借位' : '進位'}
            </span>
            {Array.from({ length: width }, (_, i) => {
              const placeFromRight = width - 1 - i
              const show = markAt(op, a, b, placeFromRight)
              if (!show) return <span key={`c-${i}`} />
              const mark = marks[placeFromRight] ?? 0
              const on = mark > 0
              const selected = carryTarget === placeFromRight
              const kind = op === '-' ? '借位' : '進位'
              return (
                <button
                  key={`c-${i}`}
                  type="button"
                  className={`column-carry ${on ? 'on' : ''} ${selected ? 'nudge' : ''}`}
                  aria-label={`第 ${placeFromRight + 1} 位${kind}${on ? ` ${mark}` : ''}`}
                  disabled={disabled || revealed}
                  onClick={() => {
                    if (op === '×') {
                      setMarkPlace(placeFromRight)
                      setMarks((cur) => ({
                        ...cur,
                        [placeFromRight]: bumpCarry(cur[placeFromRight] ?? 0),
                      }))
                      onDigit?.()
                      return
                    }
                    setMarks((cur) => ({ ...cur, [placeFromRight]: cur[placeFromRight] ? 0 : 1 }))
                  }}
                >
                  {on ? String(mark) : ''}
                </button>
              )
            })}
          </>
        )}

        <span />
        {aCells.map((ch, i) => {
          const placeFromRight = width - 1 - i
          const active = ch.trim() !== '' && placeFromRight === activePlace
          return (
            <span key={`a-${i}`} className={`column-digit ${active ? 'active' : ''}`}>
              {ch}
            </span>
          )
        })}

        <span className="column-op">{displayOp(op)}</span>
        {bCells.map((ch, i) => {
          const placeFromRight = width - 1 - i
          const active = ch.trim() !== '' && (op === '×' ? true : placeFromRight === activePlace)
          return (
            <span key={`b-${i}`} className={`column-digit ${active ? 'active' : ''}`}>
              {ch}
            </span>
          )
        })}

        <span className="column-rule" style={{ gridColumn: `1 / span ${width + 1}` }} />

        <span />
        {Array.from({ length: width }, (_, i) => {
          const placeFromRight = width - 1 - i
          const filled = answerShown
            ? answerShown[i]!.trim()
            : onesFirst[placeFromRight] ?? ''
          const focused = !revealed && !disabled && onesFirst.length === placeFromRight
          const skip = placeFromRight >= need && !filled
          if (skip) return <span key={`r-${i}`} />
          return (
            <span
              key={`r-${i}`}
              className={`column-answer ${focused ? 'focus' : ''} ${filled ? 'filled' : ''}`}
            >
              {filled}
            </span>
          )
        })}
      </div>
      {op === '×' && showMarks && !revealed && (
        <div className="column-carry-keys">
          <span className="column-carry-keys-label">進位寫幾多</span>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={disabled || carryTarget == null}
              aria-label={`進位 ${digit}`}
              onClick={() => writeCarry(Number(digit))}
            >
              {digit}
            </button>
          ))}
        </div>
      )}
      {coach && (
        <div className="column-coach">
          <div className="column-coach-head">
            <strong>{coach.title}</strong>
            <button
              type="button"
              className="speak-btn"
              onClick={() => speakCoach(coach.speak)}
            >
              <IconSprite kind="icon-sound" size={18} /> 讀出嚟
            </button>
          </div>
          <ol>
            {coach.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </div>
      )}
      <NumberPad
        value={onesFirst}
        mode="digits"
        maxLen={need}
        disabled={disabled || revealed}
        onChange={(next) => {
          setOnesFirst(next)
          onDigit?.()
          if (next.length >= need) onSubmit(typedFromOnes(next))
        }}
        onSubmit={() => {
          if (onesFirst.length < need) return
          onSubmit(typedFromOnes(onesFirst))
        }}
      />
    </div>
  )
}
