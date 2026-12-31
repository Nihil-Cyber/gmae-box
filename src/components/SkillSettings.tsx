import { useEffect, useState } from 'react'
import type { Difficulty, QuizGameId } from '../types'
import { DIFFICULTY_LABEL } from '../types'
import { PLAYER_NAME_MAX, sanitizePlayerName } from '../lib/playerName'
import { QUIZ_TITLES, canEase, maxSkill, nextSkill } from '../lib/skill'
import { IconSprite } from './IconSprite'
import { ReadingAidToggle } from './ReadingAidToggle'

const GAMES = Object.keys(QUIZ_TITLES) as QuizGameId[]

type Props = {
  skills: Record<QuizGameId, Difficulty>
  playerName: string
  readingAid: boolean
  onReadingAid: () => void
  onName: (name: string) => void
  onStep: (game: QuizGameId, delta: number) => void
  onClose: () => void
}

export function SkillSettings({ skills, playerName, readingAid, onReadingAid, onName, onStep, onClose }: Props) {
  const [draft, setDraft] = useState(playerName)

  useEffect(() => {
    setDraft(playerName)
  }, [playerName])

  function commitName() {
    const next = sanitizePlayerName(draft)
    setDraft(next)
    if (next !== playerName) onName(next)
  }

  return (
    <section>
      <div className="shell-head">
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            commitName()
            onClose()
          }}
          aria-label="返回"
        >
          <IconSprite kind="icon-back" size={26} />
        </button>
        <h2>設定</h2>
      </div>
      <label className="skill-row name-row">
        <strong>玩家名稱</strong>
        <span>問候、鼓勵同奧數應用題都會用呢個名。預設 小朋友。</span>
        <input
          className="name-input"
          value={draft}
          maxLength={PLAYER_NAME_MAX}
          autoComplete="nickname"
          enterKeyHint="done"
          placeholder="小朋友"
          aria-label="玩家名稱"
          onChange={(event) => {
            const value = event.target.value
            setDraft(value)
            if (value.trim()) onName(sanitizePlayerName(value))
          }}
          onBlur={commitName}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.currentTarget.blur()
            }
          }}
        />
      </label>
      <ReadingAidToggle on={readingAid} onToggle={onReadingAid} />
      <p className="prompt">
        一局 10 題入面，有 8 題第一次就答啱，就會自動升一級。太難可以喺度調返容易啲。
      </p>
      <div className="skill-list">
        {GAMES.map((game) => {
          const skill = skills[game]
          return (
            <div key={game} className="skill-row">
              <div>
                <strong>{QUIZ_TITLES[game]}</strong>
                <span>
                  而家 {DIFFICULTY_LABEL[skill]}
                  {skill === maxSkill(game) ? ' · 已經最高' : ''}
                </span>
              </div>
              <div className="skill-actions">
                <button
                  type="button"
                  className="ghost"
                  disabled={!canEase(game, skill)}
                  onClick={() => onStep(game, -1)}
                >
                  容易啲
                </button>
                <button
                  type="button"
                  className="ghost"
                  disabled={!nextSkill(game, skill)}
                  onClick={() => onStep(game, 1)}
                >
                  難啲
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
