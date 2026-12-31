import type { LiteracyGameId, Stats } from '../types'
import { DIFFICULTY_LABEL } from '../types'
import { IconSprite } from '../components/IconSprite'
import { ReadingAidToggle } from '../components/ReadingAidToggle'
import { LITERACY_GAMES } from '../lib/literacy'
import { useCantoneseVoice } from '../lib/speech'
import './literacy.css'

type Props = {
  stats: Stats
  onPlay: (id: LiteracyGameId | 'write') => void
  onReadingAid: () => void
  onBack: () => void
}

export function LiteracyHub({ stats, onPlay, onReadingAid, onBack }: Props) {
  const hasVoice = useCantoneseVoice()
  return (
    <section>
      <div className="shell-head">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="返回">
          <IconSprite kind="icon-back" size={26} />
        </button>
        <h2>讀寫加油站</h2>
      </div>
      <p className="prompt">每次揀一款，慢慢嚟，冇計時。</p>
      <ReadingAidToggle on={stats.readingAid} onToggle={onReadingAid} />
      {!hasVoice && (
        <p className="voice-note">呢部機未有粵語聲音，「讀出嚟」可能冇聲。玩「粵音小耳朵」嗰陣請大人幫手讀。</p>
      )}

      <div className="game-grid">
        {LITERACY_GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            className={`game-card ${game.tone}`}
            onClick={() => onPlay(game.id)}
          >
            <div>
              <div className="card-icon">
                <IconSprite kind={game.icon} size={72} />
              </div>
              <h2>{game.title}</h2>
              <p>
                {game.desc} · {DIFFICULTY_LABEL[stats[game.id].skill]}
              </p>
            </div>
            <div className="meta">答啱 {stats[game.id].firstTry} 題</div>
          </button>
        ))}
        <button type="button" className="game-card rose" onClick={() => onPlay('write')}>
          <div>
            <div className="card-icon">
              <IconSprite kind="lit-write" size={72} />
            </div>
            <h2>寫字練習</h2>
            <p>先描字，再靠記憶默寫</p>
          </div>
          <div className="meta">寫咗 {stats.writing.chars} 個字</div>
        </button>
      </div>

      <details className="parent-note">
        <summary>家長同老師睇</summary>
        <ul>
          <li>呢度係練習，唔係評估，唔可以用嚟判斷小朋友有冇讀寫障礙。</li>
          <li>如果擔心小朋友嘅讀寫，請同學校商量，或者搵教育心理學家評估。</li>
          <li>建議每次 10 分鐘左右，由「部件拆字」同「詞語積木」開始，攰就停。</li>
          <li>陪小朋友一齊讀出聲、講下點解揀呢個答案，效果會好過自己撳。</li>
          <li>記憶同搵字練習有助專心，但唔可以代替認字同閱讀。</li>
        </ul>
      </details>
    </section>
  )
}
