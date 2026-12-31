import { useState } from 'react'

type Props = {
  cells: string[]
  answer: string
  revealed: boolean
  disabled: boolean
  onSubmit: (value: string) => void
}

export function FindGrid({ cells, answer, revealed, disabled, onSubmit }: Props) {
  const [picked, setPicked] = useState<number[]>([])
  const right = new Set(answer.split(',').map(Number))
  const columns = cells.length === 9 ? 3 : 4

  function toggle(i: number) {
    setPicked((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]))
  }

  return (
    <div className="find-box">
      <div className="find-grid" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {cells.map((cell, i) => {
          const on = revealed ? right.has(i) : picked.includes(i)
          return (
            <button
              key={i}
              type="button"
              className={`find-cell ${on ? 'is-on' : ''}`}
              aria-pressed={on}
              disabled={disabled}
              onClick={() => toggle(i)}
            >
              {cell}
            </button>
          )
        })}
      </div>
      {!disabled && (
        <button
          type="button"
          className="primary"
          disabled={!picked.length}
          onClick={() => onSubmit([...picked].sort((a, b) => a - b).join(','))}
        >
          搵齊喇（揀咗 {picked.length} 個）
        </button>
      )}
    </div>
  )
}
