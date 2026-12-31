import type { ShapeFigure as Figure, ShapeKind } from '../types'

/** 淨係個形狀，俾其他 SVG 入面用；顏色由外面 <g> 定。 */
export function ShapeGlyph({ kind }: { kind: ShapeKind }) {
  return geometry(kind)
}

function geometry(kind: ShapeKind) {
  switch (kind) {
    case 'circle':
      return <circle cx="50" cy="50" r="32" />
    case 'ring':
      return (
        <path
          fillRule="evenodd"
          d="M50 18 A32 32 0 1 1 50 82 A32 32 0 1 1 50 18Z M50 34 A16 16 0 1 1 50 66 A16 16 0 1 1 50 34Z"
        />
      )
    case 'square':
      return <rect x="20" y="20" width="60" height="60" rx="4" />
    case 'triangle':
      return <polygon points="50,16 86,84 14,84" />
    case 'diamond':
      return <polygon points="50,12 88,50 50,88 12,50" />
    case 'star':
      return (
        <polygon points="50,12 61,38 90,38 67,56 76,84 50,68 24,84 33,56 10,38 39,38" />
      )
    case 'heart':
      return (
        <path d="M50 86 C22 64 14 46 14 34 C14 22 24 14 34 14 C42 14 48 18 50 26 C52 18 58 14 66 14 C76 14 86 22 86 34 C86 46 78 64 50 86Z" />
      )
    case 'hexagon':
      return <polygon points="50,14 82,32 82,68 50,86 18,68 18,32" />
    case 'pentagon':
      return <polygon points="50,14 86,42 72,84 28,84 14,42" />
    case 'plus':
      return <polygon points="38,18 62,18 62,38 82,38 82,62 62,62 62,82 38,82 38,62 18,62 18,38 38,38" />
    case 'oval':
      return <ellipse cx="50" cy="50" rx="22" ry="34" />
    case 'crescent':
      return <path d="M62 18 A34 34 0 1 0 62 82 A40 40 0 0 1 62 18Z" />
    case 'arrow':
      return <polygon points="50,12 82,46 64,46 64,88 36,88 36,46 18,46" />
    case 'trap':
      return <polygon points="28,22 72,22 88,82 12,82" />
  }
}

/** 表情放喺圖形嘅重心；圓環中間係窿，所以冇表情。 */
const FACE_AT: Partial<Record<ShapeKind, [number, number]>> = {
  triangle: [50, 64],
  star: [50, 48],
  heart: [50, 42],
  crescent: [31, 50],
  arrow: [50, 42],
  trap: [50, 56],
}

function Face({ kind, rotation }: { kind: ShapeKind; rotation: number }) {
  if (kind === 'ring') return null
  const [x, y] = FACE_AT[kind] ?? [50, 50]
  const size = kind === 'crescent' ? 0.62 : kind === 'oval' || kind === 'star' ? 0.85 : 1
  return (
    // 圖形點轉都好，表情永遠企直，唔會變成另一個分辨線索。
    <g transform={`rotate(${rotation} 50 50) translate(${x} ${y}) rotate(${-rotation}) scale(${size})`}>
      <ellipse cx="-9" cy="-2" rx="5" ry="6" fill="#FFFFFF" />
      <ellipse cx="9" cy="-2" rx="5" ry="6" fill="#FFFFFF" />
      <ellipse cx="-8" cy="-1" rx="2.8" ry="3.8" fill="#2B2118" />
      <ellipse cx="10" cy="-1" rx="2.8" ry="3.8" fill="#2B2118" />
      <path d="M-5 8 Q0 13.5 5 8" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

export function ShapeFigure({ figure }: { figure: Figure }) {
  const turn = `rotate(${figure.rotation} 50 50)`
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <g transform={`translate(0 5) ${turn}`} fill={`color-mix(in srgb, ${figure.color} 72%, #2B2118)`}>
        {geometry(figure.kind)}
      </g>
      <g transform={turn} fill={figure.color}>
        {geometry(figure.kind)}
      </g>
      <Face kind={figure.kind} rotation={figure.rotation} />
    </svg>
  )
}
