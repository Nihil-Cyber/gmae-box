import { PetSprite } from '../games/garden/PetSprite'
import { GAME_BUDDY } from '../lib/buddies'
import type { GameId } from '../types'
import { IconSprite } from './IconSprite'
import './buddy.css'

type Mood = 'idle' | 'happy' | 'oops'

/** 陪玩動物：答啱會跳起，答錯側頭諗。 */
export function Buddy({ game, mood = 'idle', size = 72 }: { game: GameId; mood?: Mood; size?: number }) {
  return (
    <span className={`buddy ${mood}`} aria-hidden="true">
      <PetSprite kind={GAME_BUDDY[game].pet} mood={mood === 'happy' ? 'happy' : 'normal'} size={size} />
    </span>
  )
}

/** 開場同完局嘅大場景。 */
export function BuddyScene({ game, won = false, line }: { game: GameId; won?: boolean; line?: string }) {
  const { icon, hello } = GAME_BUDDY[game]
  return (
    <div className={`buddy-scene ${won ? 'won' : ''}`}>
      <svg className="buddy-land" viewBox="0 0 360 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <circle cx="318" cy="38" r="21" fill="#F7C948" />
        <g className="drift" fill="#FFFFFF">
          <path d="M30 58 Q14 58 16 44 Q20 32 34 36 Q42 18 60 28 Q80 24 80 42 Q92 46 86 58 Z" />
        </g>
        <path d="M0 132 Q70 84 152 122 Q240 78 360 124 V190 H0 Z" fill="#A5DCA2" />
        <path d="M0 158 Q110 126 214 150 Q300 134 360 152 V190 H0 Z" fill="#6FC07C" />
        <g fill="#FFFDF8">
          <circle cx="30" cy="172" r="4" />
          <circle cx="334" cy="170" r="4" />
          <circle cx="206" cy="180" r="4" />
        </g>
        <g fill="#F7C948">
          <circle cx="58" cy="180" r="4" />
          <circle cx="312" cy="181" r="4" />
        </g>
      </svg>
      <p className="buddy-line">{line ?? hello}</p>
      <div className="buddy-cast" aria-hidden="true">
        <Buddy game={game} mood={won ? 'happy' : 'idle'} size={126} />
        <span className="buddy-prop">
          <IconSprite kind={won ? 'icon-star' : icon} size={86} />
        </span>
      </div>
    </div>
  )
}
