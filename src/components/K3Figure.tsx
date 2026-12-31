import type { ReactNode } from 'react'
import type { Gem, K3Art, K3Figure, Maze } from '../lib/k3/figure'
import { ShapeGlyph } from './ShapeFigure'
import { wordPictureSrc } from './WordPicture'
import './k3.css'

const INK = '#2B2118'
const GEMS: Record<Gem, [string, string]> = {
  green: ['#5DBB72', '#2F7A4A'],
  gold: ['#F7C948', '#C98A2E'],
  purple: ['#A08BDB', '#5A4A8A'],
  red: ['#E24C3B', '#A32E22'],
}
const DOT_AT: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[34, 50], [66, 50]],
  3: [[50, 32], [33, 63], [67, 63]],
  4: [[34, 34], [66, 34], [34, 66], [66, 66]],
  5: [[30, 32], [70, 32], [50, 50], [30, 68], [70, 68]],
}

/** 100 × 100 嘅細圖。 */
function Art({ art }: { art: K3Art }) {
  switch (art.t) {
    case 'shape':
      return (
        <g fill={art.color}>
          <ShapeGlyph kind={art.shape} />
        </g>
      )
    case 'pic':
      return (
        <image
          href={wordPictureSrc(art.id)}
          width="100"
          height="100"
          style={art.shadow ? { filter: 'brightness(0) opacity(0.82)' } : undefined}
        />
      )
    case 'dots':
      return (
        <>
          <circle cx="50" cy="50" r="46" fill="#FFFFFF" stroke="#C9B48A" strokeWidth="3" />
          {DOT_AT[art.n]?.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="10" fill={art.color} />)}
        </>
      )
    case 'gem': {
      const [light, dark] = GEMS[art.gem]
      return (
        <>
          <path d="M28 22 H72 L92 46 L50 90 L8 46 Z" fill={dark} stroke={dark} strokeWidth="5" strokeLinejoin="round" />
          <path d="M28 22 H72 L92 46 H8 Z" fill={light} />
          <path d="M34 46 H66 L50 90 Z" fill={light} />
          <path d="M32 28 H48 L40 42 H20 Z" fill="#FFFFFF" opacity="0.5" />
        </>
      )
    }
    case 'lines':
      return (
        <g stroke={INK} strokeWidth="6" strokeLinecap="round">
          <path d="M16 0 H84" transform={`rotate(${art.a} 50 50) translate(0 32)`} />
          <path d="M16 0 H84" transform={`rotate(${art.a} 50 50) translate(0 68) rotate(${art.b - art.a} 50 0)`} />
        </g>
      )
    case 'view':
      return (
        <>
          {art.cols.flatMap((height, c) =>
            Array.from({ length: height }, (_, z) => (
              <rect key={`${c}-${z}`} x={11 + c * 26} y={64 - z * 26} width="26" height="26" fill="#7FBDE8" stroke="#1F5A8A" strokeWidth="3" />
            )),
          )}
        </>
      )
    case 'overlay':
      return (
        <g fill="none" stroke="#5A4A8A" strokeWidth="5" strokeLinejoin="round">
          {art.shapes.map((kind) => (
            <ShapeGlyph key={kind} kind={kind} />
          ))}
        </g>
      )
  }
}

export function K3ArtView({ art }: { art: K3Art }) {
  return (
    <svg className="k3-art" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <Art art={art} />
    </svg>
  )
}

function At({ x, y, size, art }: { x: number; y: number; size: number; art: K3Art }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 100})`}>
      <Art art={art} />
    </g>
  )
}

function Num({ x, y, size = 24, fill = INK, children }: { x: number; y: number; size?: number; fill?: string; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight="900" textAnchor="middle" dominantBaseline="central" fill={fill}>
      {children}
    </text>
  )
}

function Cubes({ h, arrow }: { h: number[][]; arrow?: boolean }) {
  const at = (x: number, y: number, z: number) => [140 + (x - y) * 28, 104 + (x + y) * 16 - z * 32] as const
  const poly = (points: (readonly [number, number])[]) => points.map((p) => p.join(',')).join(' ')
  const blocks = h
    .flatMap((row, y) => row.flatMap((height, x) => Array.from({ length: height }, (_, z) => ({ x, y, z }))))
    .sort((a, b) => a.x + a.y - (b.x + b.y) || a.z - b.z)
  return (
    <svg viewBox="0 0 300 200">
      {blocks.map(({ x, y, z }) => (
        <g key={`${x}${y}${z}`} stroke="#1F5A8A" strokeWidth="2.5" strokeLinejoin="round">
          <polygon fill="#BFE3F2" points={poly([at(x, y, z + 1), at(x + 1, y, z + 1), at(x + 1, y + 1, z + 1), at(x, y + 1, z + 1)])} />
          <polygon fill="#7FBDE8" points={poly([at(x, y + 1, z + 1), at(x + 1, y + 1, z + 1), at(x + 1, y + 1, z), at(x, y + 1, z)])} />
          <polygon fill="#4C9BD6" points={poly([at(x + 1, y, z + 1), at(x + 1, y + 1, z + 1), at(x + 1, y + 1, z), at(x + 1, y, z)])} />
        </g>
      ))}
      {arrow && (
        <path d="M66 190 L104 168 M86 164 L105 167 L98 185" fill="none" stroke="#E24C3B" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  )
}

function MazeView({ maze }: { maze: Maze }) {
  const { size } = maze
  const cell = 40
  const walls: string[] = [`M0 0 H${size * cell} V${size * cell} H0 Z`]
  maze.open.forEach((open, i) => {
    const r = Math.floor(i / size)
    const c = i % size
    if (c < size - 1 && !open.includes(i + 1)) walls.push(`M${(c + 1) * cell} ${r * cell} v${cell}`)
    if (r < size - 1 && !open.includes(i + size)) walls.push(`M${c * cell} ${(r + 1) * cell} h${cell}`)
  })
  const spot = (i: number) => ({ x: (i % size) * cell + 4, y: Math.floor(i / size) * cell + 4 })
  return (
    <svg className="is-tall" viewBox={`-6 -6 ${size * cell + 12} ${size * cell + 12}`}>
      <rect width={size * cell} height={size * cell} fill="#EAF6E4" />
      <path d={walls.join(' ')} fill="none" stroke="#2F7A4A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {maze.exits.map((exit) => (
        <At key={exit.cell} {...spot(exit.cell)} size={32} art={{ t: 'pic', id: exit.pic }} />
      ))}
      <At {...spot(maze.start)} size={32} art={{ t: 'pic', id: 'dog' }} />
    </svg>
  )
}

function Clock({ h, m }: { h: number; m: number }) {
  return (
    <svg className="is-small" viewBox="0 0 200 200">
      <circle cx="100" cy="106" r="92" fill="#C98A2E" />
      <circle cx="100" cy="100" r="92" fill="#F7C948" />
      <circle cx="100" cy="100" r="78" fill="#FFFDF8" />
      {Array.from({ length: 12 }, (_, i) => {
        const turn = ((i + 1) * Math.PI) / 6
        return (
          <Num key={i} x={100 + Math.sin(turn) * 63} y={100 - Math.cos(turn) * 63} size={19}>
            {i + 1}
          </Num>
        )
      })}
      <g strokeLinecap="round">
        <path d="M100 100 V66" stroke="#E24C3B" strokeWidth="10" transform={`rotate(${(h % 12) * 30 + m / 2} 100 100)`} />
        <path d="M100 100 V50" stroke={INK} strokeWidth="6" transform={`rotate(${m * 6} 100 100)`} />
      </g>
      <circle cx="100" cy="100" r="7" fill={INK} />
    </svg>
  )
}

function Ring({ cx, items, ask }: { cx: number; items: (string | null)[]; ask?: number }) {
  return (
    <>
      <circle cx={cx} cy="80" r="56" fill="none" stroke="#F9D9A8" strokeWidth="40" />
      {items.map((id, i) => {
        const turn = (i * Math.PI) / 3
        const x = cx + Math.sin(turn) * 56
        const y = 80 - Math.cos(turn) * 56
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="17" fill="#FFFFFF" />
            {id && <At x={x - 14} y={y - 14} size={28} art={{ t: 'pic', id }} />}
            {i === ask && <Num x={x} y={y} fill="#B93A2C">？</Num>}
          </g>
        )
      })}
    </>
  )
}

function Code({ on, n, x, y }: { on: number[]; n: ReactNode; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${(i % 2) * 26} ${Math.floor(i / 2) * 26})`}>
          <rect width="26" height="26" fill="#FCE3C4" stroke="#C98A2E" strokeWidth="2.5" />
          {on.includes(i) && <circle cx="13" cy="13" r="6.5" fill={INK} />}
        </g>
      ))}
      <Num x={26} y={68}>{n}</Num>
    </g>
  )
}

type Scale = Extract<K3Figure, { f: 'balance' }>['scales'][number]

function Balance({ scale, x }: { scale: Scale; x: number }) {
  const drop = scale.tip === '=' ? 0 : scale.tip === 'l' ? 14 : -14
  const pan = (items: K3Art[], cx: number, y: number) => {
    const size = items.length > 2 ? 17 : 26
    const left = cx - (items.length * size) / 2
    return (
      <>
        {items.map((art, i) => (
          <At key={i} x={left + i * size} y={y - size} size={size} art={art} />
        ))}
        <path d={`M${cx - 32} ${y} H${cx + 32} Q${cx + 24} ${y + 13} ${cx} ${y + 13} Q${cx - 24} ${y + 13} ${cx - 32} ${y} Z`} fill="#BFE3F2" stroke="#2B78B5" strokeWidth="2.5" />
        <path d={`M${cx} ${y + 13} V${y + 28}`} stroke="#2B78B5" strokeWidth="5" />
      </>
    )
  }
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M75 96 L98 142 H52 Z" fill="#2B78B5" stroke="#2B78B5" strokeWidth="6" strokeLinejoin="round" />
      <path d={`M36 ${84 + drop} L75 90 L114 ${84 - drop}`} fill="none" stroke="#1F5A8A" strokeWidth="7" strokeLinecap="round" />
      {pan(scale.l, 36, 56 + drop)}
      {pan(scale.r, 114, 56 - drop)}
      <circle cx="75" cy="92" r="7" fill="#F7C948" />
    </g>
  )
}

function draw(figure: K3Figure): ReactNode {
  switch (figure.f) {
    case 'numbers':
      return (
        <svg viewBox={`0 0 ${figure.values.length * 52} 60`}>
          {figure.values.map((n, i) => (
            <g key={i}>
              <circle cx={26 + i * 52} cy="33" r="24" fill="#E0A92E" />
              <circle cx={26 + i * 52} cy="29" r="24" fill={n === null ? '#FFFDF8' : '#FFE9A8'} stroke="#E0A92E" strokeWidth="2" />
              <Num x={26 + i * 52} y={30} fill={n === null ? '#B93A2C' : INK}>{n ?? '？'}</Num>
            </g>
          ))}
        </svg>
      )
    case 'row': {
      const per = figure.items.length > 4 ? 4 : figure.items.length
      const lines = Math.ceil(figure.items.length / per)
      return (
        <svg className={per === 1 ? 'is-small' : ''} viewBox={`0 0 ${per * 120 - 10} ${lines * 116 - 8}`}>
          {figure.items.map((art, i) => {
            const x = (i % per) * 120 + 5
            const y = Math.floor(i / per) * 116 + 4
            return art ? (
              <At key={i} x={x} y={y} size={100} art={art} />
            ) : (
              <Num key={i} x={x + 50} y={y + 52} size={64} fill="#B93A2C">？</Num>
            )
          })}
          {figure.join && <Num x={115} y={54} size={34}>{figure.join}</Num>}
        </svg>
      )
    }
    case 'groups': {
      const per = 6
      let y = 0
      const drawn = figure.rows.map((row, r) => {
        const top = y
        const lines = Math.ceil(row.n / per)
        y += lines * 46 + 14
        return (
          <g key={r}>
            <rect x="0" y={top} width="290" height={lines * 46 + 6} rx="14" fill={r ? '#E7F3DF' : '#E3F1F8'} />
            {Array.from({ length: row.n }, (_, i) => (
              <At key={i} x={8 + (i % per) * 46} y={top + 4 + Math.floor(i / per) * 46} size={42} art={{ t: 'pic', id: row.pic }} />
            ))}
          </g>
        )
      })
      return <svg viewBox={`0 0 290 ${y - 8}`}>{drawn}</svg>
    }
    case 'scene':
      return (
        <svg viewBox="0 0 300 166">
          {figure.shapes.map((item, i) =>
            item.s === 'block' ? (
              <rect key={i} x={item.x} y={item.y} width={item.w} height={item.h} rx="6" fill={item.c} />
            ) : (
              <g key={i} fill={item.c} stroke="#FFFDF8" strokeWidth="3" transform={`translate(${item.x} ${item.y}) scale(${item.w / 100} ${item.h / 100})`}>
                <ShapeGlyph kind={item.s} />
              </g>
            ),
          )}
        </svg>
      )
    case 'ropes':
      return (
        <svg viewBox="0 0 300 180">
          {figure.waves.map((waves, i) => {
            const y = 26 + i * 43
            const step = waves ? 240 / (waves * 2) : 240
            const path = waves
              ? `M44 ${y} ${Array.from({ length: waves * 2 }, (_, k) => `q${step / 2} ${k % 2 ? 30 : -30} ${step} 0`).join(' ')}`
              : `M44 ${y} H284`
            return (
              <g key={i}>
                <Num x={16} y={y}>{'ABCD'[i]}</Num>
                <path d={path} fill="none" stroke={['#7463AE', '#E24C3B', '#4DAA68', '#2B78B5'][i]} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )
          })}
        </svg>
      )
    case 'outfits': {
      const left = (n: number, w: number) => 150 - (n * w) / 2
      return (
        <svg viewBox="0 0 300 140">
          {figure.tops.map((top, i) => (
            <g key={i} transform={`translate(${left(figure.tops.length, 60) + i * 60 + 2} 4)`}>
              <path d="M18 4 Q28 14 38 4 L54 14 L47 32 L41 28 V64 H15 V28 L9 32 L2 14 Z" fill={top.color} stroke={top.color} strokeWidth="4" strokeLinejoin="round" />
              {top.star && (
                <g fill="#FFFDF8" transform="translate(13 27) scale(0.3)">
                  <ShapeGlyph kind="star" />
                </g>
              )}
            </g>
          ))}
          {figure.shoes.map((color, i) => (
            <g key={i} fill={color} transform={`translate(${left(figure.shoes.length, 84) + i * 84 + 4} 92)`}>
              {[0, 38].map((x) => (
                <g key={x} transform={`translate(${x} 0)`}>
                  <path d="M4 6 H16 Q20 18 32 20 Q36 24 34 32 H4 Z" />
                  <rect x="2" y="30" width="34" height="6" rx="3" fill={INK} />
                </g>
              ))}
            </g>
          ))}
        </svg>
      )
    }
    case 'grid': {
      const cols = Math.max(...figure.cells.map(([, c]) => c)) + 1
      const rows = Math.max(...figure.cells.map(([r]) => r)) + 1
      return (
        <svg className="is-small" viewBox={`-4 -4 ${cols * 50 + 8} ${rows * 50 + 8}`}>
          {figure.cells.map(([r, c]) => (
            <rect key={`${r}${c}`} x={c * 50} y={r * 50} width="50" height="50" fill="#FFF3D6" stroke="#D9784F" strokeWidth="5" />
          ))}
        </svg>
      )
    }
    case 'queue':
      return (
        <svg viewBox="0 0 300 96">
          <rect y="22" width="104" height="52" rx="26" fill="#E3F1F8" />
          <rect x="196" y="22" width="104" height="52" rx="26" fill="#E7F3DF" />
          <Num x={52} y={49} size={22}>{`前面 ${figure.front} 個`}</Num>
          <Num x={248} y={49} size={22}>{`後面 ${figure.back} 個`}</Num>
          <At x={102} y={0} size={96} art={{ t: 'pic', id: 'person' }} />
        </svg>
      )
    case 'cubes':
      return <Cubes h={figure.h} arrow={figure.arrow} />
    case 'ring':
      return (
        <svg viewBox="0 0 330 160">
          <Ring cx={79} items={figure.full} />
          <Ring cx={251} items={figure.turned} ask={figure.ask} />
          <path d="M57 80 A22 22 0 1 1 79 102 M89 92 L78 102 L89 112" fill="none" stroke="#E24C3B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'code':
      return (
        <svg viewBox="0 0 300 178">
          {figure.samples.map((sample, i) => (
            <Code key={i} {...sample} x={12 + i * 74} y={4} />
          ))}
          <path d="M10 92 H290" stroke="#E0C68E" strokeWidth="3" strokeDasharray="7 7" />
          <Code on={figure.ask} n={<tspan fill="#B93A2C">？</tspan>} x={124} y={102} />
        </svg>
      )
    case 'balance':
      return (
        <svg className={figure.scales.length === 1 ? 'is-small' : ''} viewBox={`0 0 ${figure.scales.length * 154} 148`}>
          {figure.scales.map((scale, i) => (
            <Balance key={i} scale={scale} x={i * 154 + 2} />
          ))}
        </svg>
      )
    case 'clock':
      return <Clock h={figure.h} m={figure.m} />
    case 'measure': {
      const x = 5 + figure.from * 29
      const w = (figure.to - figure.from) * 29
      return (
        <svg viewBox="0 0 300 92">
          <rect x={x} y="20" width={w - 22} height="26" fill="#F7C948" />
          <rect x={x} y="20" width="13" height="26" rx="4" fill="#F08A9E" />
          <path d={`M${x + w - 22} 20 L${x + w} 33 L${x + w - 22} 46 Z`} fill="#F4D3A8" />
          <path d={`M${x + w - 8} 28 L${x + w} 33 L${x + w - 8} 38 Z`} fill={INK} />
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={5 + i * 29} y="54" width="29" height="29" fill={i % 2 ? '#DCF0F7' : '#FFFDF8'} stroke="#2B78B5" strokeWidth="2" />
          ))}
          <path d={`M${x} 10 V54 M${x + w} 10 V54`} stroke="#E24C3B" strokeWidth="2" strokeDasharray="4 4" />
        </svg>
      )
    }
    case 'maze':
      return <MazeView maze={figure.maze} />
  }
}

export function K3FigureView({ figure, label }: { figure: K3Figure; label: string }) {
  return (
    <div className="k3-figure" role="img" aria-label={`題目圖：${label}`}>
      {draw(figure)}
    </div>
  )
}
