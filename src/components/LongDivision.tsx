import { useEffect, useState } from 'react'
import { NumberPad } from './NumberPad'
import { IconSprite } from './IconSprite'
import {
  dividendDigits,
  longDivCoach,
  longDivScratch,
  longDivSteps,
  placeNumber,
} from '../lib/longDiv'

type Props = {
  dividend: number
  divisor: number
  expected: number
  disabled?: boolean
  revealed?: boolean
  onSubmit: (value: string) => void
  onDigit?: () => void
  /** 寫咗一個唔啱嘅商數字。 */
  onMistake?: () => void
}

function speakCoach(text: string) {
  if (!window.speechSynthesis || !text) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = 'zh-HK'
  utter.rate = 0.85
  window.speechSynthesis.speak(utter)
}

export function LongDivision({
  dividend,
  divisor,
  expected,
  disabled = false,
  revealed = false,
  onSubmit,
  onDigit,
  onMistake,
}: Props) {
  const digits = dividendDigits(dividend)
  const width = digits.length
  const steps = longDivSteps(dividend, divisor)
  const need = Math.max(1, steps.length)
  const [typed, setTyped] = useState('')

  useEffect(() => {
    setTyped('')
  }, [dividend, divisor, expected])

  const scratch = longDivScratch(dividend, divisor, revealed ? String(expected) : typed)
  const last = scratch[scratch.length - 1]
  const blocked = Boolean(last && last.status !== 'ok' && !revealed)
  const shown = revealed ? String(expected) : typed
  const coach = revealed ? null : longDivCoach(dividend, divisor, typed)
  const currentAlign = !revealed && typed.length < need ? (steps[typed.length]?.align ?? -1) : -1
  const cols = { gridTemplateColumns: `repeat(${width}, 2.4rem)` }

  return (
    <div className="column-math">
      <div className="long-div">
        <div className="long-div-row">
          <span className="long-div-gutter" />
          <div className="long-div-cols long-div-q-pad" style={cols}>
            {digits.map((_, i) => {
              const stepI = steps.findIndex((step) => step.align === i)
              if (stepI < 0) return <span key={`q-${i}`} />
              const filled = shown[stepI] ?? ''
              const focused = !revealed && !disabled && typed.length === stepI
              return (
                <span
                  key={`q-${i}`}
                  className={`column-answer ${focused ? 'focus' : ''} ${filled ? 'filled' : ''}`}
                >
                  {filled}
                </span>
              )
            })}
          </div>
        </div>
        <div className="long-div-row">
          <span className="long-div-divisor">{divisor}</span>
          <div className="long-div-house">
            <div className="long-div-cols" style={cols}>
              {digits.map((d, i) => (
                <span
                  key={`d-${i}`}
                  className={`long-div-cell dividend ${i === currentAlign ? 'active' : ''}`}
                >
                  {d}
                </span>
              ))}
            </div>
            {scratch.map((row, idx) => {
              const next = steps[idx + 1]
              const remainCells = placeNumber(
                row.status === 'over' ? row.product : row.remainder,
                row.align,
                width,
              )
              if (row.status === 'ok' && next) remainCells[next.align] = String(digits[next.align])
              return (
                <div key={`w-${idx}`} className="long-div-work">
                  <div className="long-div-cols" style={cols}>
                    {placeNumber(row.product, row.align, width).map((ch, i) => (
                      <span key={`p-${idx}-${i}`} className="long-div-cell product">
                        {ch}
                      </span>
                    ))}
                  </div>
                  <span className="long-div-minus" />
                  {row.status !== 'over' && (
                    <div className="long-div-cols" style={cols}>
                      {remainCells.map((ch, i) => (
                        <span key={`r-${idx}-${i}`} className="long-div-cell remain">
                          {ch}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
      {coach && (
        <div className="column-coach">
          <div className="column-coach-head">
            <strong>{coach.title}</strong>
            <button type="button" className="speak-btn" onClick={() => speakCoach(coach.speak)}>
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
        value={typed}
        mode="digits"
        maxLen={blocked ? typed.length : need}
        disabled={disabled || revealed}
        onChange={(next) => {
          setTyped(next)
          onDigit?.()
          if (next.length <= typed.length) return
          const done = longDivScratch(dividend, divisor, next)
          if (done[done.length - 1]?.status !== 'ok') onMistake?.()
          else if (next.length >= need) onSubmit(String(Number(next)))
        }}
        onSubmit={() => {
          if (typed.length < need || blocked) return
          onSubmit(String(Number(typed)))
        }}
      />
    </div>
  )
}
