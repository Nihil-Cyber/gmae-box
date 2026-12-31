import { useState } from 'react'
import type { OrderTile } from '../types'
import { ORDER_JOIN } from '../lib/literacy/sentence'
import { WordPicture } from './WordPicture'

type Props = {
  tiles: OrderTile[]
  preview?: OrderTile[]
  need: number
  disabled: boolean
  onSubmit: (value: string) => void
}

function Face({ tile }: { tile: OrderTile }) {
  if (!tile.picture) return <>{tile.text}</>
  return (
    <>
      <WordPicture id={tile.picture} />
      <small>{tile.text}</small>
    </>
  )
}

export function TileOrder({ tiles, preview, need, disabled, onSubmit }: Props) {
  const [picked, setPicked] = useState<string[]>([])
  const [studying, setStudying] = useState(Boolean(preview))
  const byId = new Map(tiles.map((tile) => [tile.id, tile]))
  const pictures = tiles.some((tile) => tile.picture)

  if (preview && studying) {
    return (
      <div className="order-box">
        <p className="rules">由左至右記住次序，唔使趕。</p>
        <ol className="order-row is-pictures" aria-label="要記住嘅次序">
          {preview.map((tile) => (
            <li key={tile.id} className="order-tile">
              <Face tile={tile} />
            </li>
          ))}
        </ol>
        <button type="button" className="primary" onClick={() => setStudying(false)}>
          記住喇
        </button>
      </div>
    )
  }

  return (
    <div className="order-box">
      <ol className={`order-row order-slots ${pictures ? 'is-pictures' : ''}`} aria-label="你排嘅次序">
        {Array.from({ length: need }, (_, i) => {
          const tile = byId.get(picked[i] ?? '')
          return (
            <li key={i}>
              {tile ? (
                <button
                  type="button"
                  className="order-tile"
                  disabled={disabled}
                  aria-label={`第 ${i + 1} 個：${tile.text}，撳一下拎走`}
                  onClick={() => setPicked((cur) => cur.filter((id) => id !== tile.id))}
                >
                  <Face tile={tile} />
                </button>
              ) : (
                <span className="order-slot">{i + 1}</span>
              )}
            </li>
          )
        })}
      </ol>
      {!disabled && <div className={`order-row ${pictures ? 'is-pictures' : ''}`}>
        {tiles.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className="order-tile"
            disabled={picked.includes(tile.id) || picked.length >= need}
            onClick={() => setPicked((cur) => [...cur, tile.id])}
          >
            <Face tile={tile} />
          </button>
        ))}
      </div>}
      {!disabled && (
        <div className="actions">
          {preview ? (
            <button
              type="button"
              className="ghost"
              onClick={() => {
                setPicked([])
                setStudying(true)
              }}
            >
              再睇一次
            </button>
          ) : (
            <button type="button" className="ghost" disabled={!picked.length} onClick={() => setPicked([])}>
              重新排
            </button>
          )}
          <button
            type="button"
            className="primary"
            disabled={picked.length < need}
            onClick={() => onSubmit(picked.join(ORDER_JOIN))}
          >
            排好喇
          </button>
        </div>
      )}
    </div>
  )
}
