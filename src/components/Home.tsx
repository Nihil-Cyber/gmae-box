import type { GameId, QuizGameId, Stats } from '../types'
import { DIFFICULTY_LABEL } from '../types'
import { IconSprite, StarMark, type IconKind } from './IconSprite'
import { Mascot } from './Mascot'

function isQuiz(id: GameId): id is QuizGameId {
  return id !== 'sudoku' && id !== 'smartSudoku' && id !== 'tents'
}

const GAMES: {
  id: GameId
  title: string
  desc: string
  icon: IconKind
    tone: 'mint' | 'coral' | 'grape' | 'sky' | 'rose' | 'amber' | 'teal' | 'indigo' | 'grass'
}[] = [
  {
    id: 'addsub',
    title: '加加減減',
    desc: '單數到雙位直式加減',
    icon: 'home-addsub',
    tone: 'mint',
  },
  {
    id: 'muldiv',
    title: '乘乘除除',
    desc: '乘數表、直式乘、長除法',
    icon: 'home-muldiv',
    tone: 'coral',
  },
  {
    id: 'olympiad',
    title: '奧數挑戰',
    desc: '規律、巧算、應用題',
    icon: 'home-olympiad',
    tone: 'grape',
  },
  {
    id: 'k3math',
    title: 'K3 數學樂園',
    desc: '圖形、規律、天平、迷宮',
    icon: 'home-k3',
    tone: 'amber',
  },
  {
    id: 'sudoku',
    title: '四宮數獨',
    desc: '4 × 4 入門數獨',
    icon: 'home-sudoku',
    tone: 'sky',
  },
  {
    id: 'smartSudoku',
    title: '智能數獨',
    desc: '彩色 6 × 6，一樣唔重複',
    icon: 'home-smart-sudoku',
    tone: 'indigo',
  },
  {
    id: 'tents',
    title: '樹同帳幕',
    desc: '一棵樹配一個帳幕，行列格數要啱',
    icon: 'home-tents',
    tone: 'grass',
  },
  {
    id: 'shapes',
    title: '圖形一樣',
    desc: '睇兩個圖形，一樣定唔同',
    icon: 'home-shapes',
    tone: 'teal',
  },
  {
    id: 'readchar',
    title: '認一認字',
    desc: '睇圖、認字、辨相似字',
    icon: 'home-readchar',
    tone: 'rose',
  },
  {
    id: 'vocab',
    title: '單字配對',
    desc: '詞語、意思、填字',
    icon: 'home-vocab',
    tone: 'amber',
  },
  {
    id: 'english',
    title: '英文認字',
    desc: '睇圖揀英文字、認意思、補字母',
    icon: 'home-english',
    tone: 'sky',
  },
]

type Props = {
  stats: Stats
  onPlay: (id: GameId) => void
  onGarden: () => void
  onSkill: () => void
  onReview: () => void
  onLiteracy: () => void
  onToggleMute: () => void
}

export function Home({ stats, onPlay, onGarden, onSkill, onReview, onLiteracy, onToggleMute }: Props) {
  const petHint = stats.garden.placedPets.length > 0 || stats.garden.activePet
    ? '寵物喺度等你摸一摸'
    : '用星星領養寵物、換裝飾'

  return (
    <section>
      <div className="topbar">
        <div className="star-bank" aria-label={`已得到 ${stats.stars} 粒星星`}>
          <StarMark size={22} />
          <span>{stats.stars}</span>
        </div>
        <div className="topbar-tools">
          <button type="button" className="pill" onClick={onSkill}>
            設定
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleMute}
            aria-label={stats.muted ? '開啟聲音' : '關閉聲音'}
          >
            <IconSprite kind={stats.muted ? 'icon-mute' : 'icon-sound'} size={26} />
          </button>
        </div>
      </div>

      <div className="hero">
        <Mascot className="mascot" />
        <div>
          <h1>Gmae Box</h1>
          <p className="tagline">有意義嘅教育遊戲盒</p>
          <p>{stats.playerName}，練習賺星星，返家園佈置同養寵物啦！</p>
        </div>
      </div>

      <button type="button" className="game-card peach wide" onClick={onGarden}>
        <div>
          <div className="card-icon">
            <IconSprite kind="home-garden" size={64} />
          </div>
          <h2>我嘅家園</h2>
          <p>{petHint}</p>
        </div>
          <div className="meta">寵物 · 裝飾 · 帽仔 · 背景</div>
      </button>

      {stats.missed.length > 0 && (
        <button type="button" className="game-card sky wide" onClick={onReview}>
          <div>
            <div className="card-icon">
              <IconSprite kind="home-olympiad" size={64} />
            </div>
            <h2>再練一次</h2>
            <p>複習答錯過嘅題，答啱就移出清單</p>
          </div>
          <div className="meta">{stats.missed.length} 題</div>
        </button>
      )}

      <button type="button" className="game-card indigo wide" onClick={onLiteracy}>
        <div>
          <div className="card-icon">
            <IconSprite kind="home-literacy" size={64} />
          </div>
          <h2>讀寫加油站</h2>
          <p>部件、讀音、詞語、句子、記憶同寫字</p>
        </div>
        <div className="meta">7 款練習</div>
      </button>

      <div className="game-grid">
        {GAMES.map((game) => {
          const extra =
            game.id === 'sudoku'
              ? `完成 ${stats.sudoku.wins} 局`
              : game.id === 'smartSudoku'
                ? `完成 ${stats.smartSudoku.completed} 局`
                : game.id === 'tents'
                  ? `完成 ${stats.tents.wins} 局`
                  : `答啱 ${stats[game.id].firstTry} 題`
          return (
            <button
              key={game.id}
              type="button"
              className={`game-card ${game.tone}`}
              onClick={() => onPlay(game.id)}
            >
              <div>
                <div className="card-icon">
                  <IconSprite kind={game.icon} size={56} />
                </div>
                <h2>{game.title}</h2>
                <p>
                  {game.desc}
                  {isQuiz(game.id) ? ` · ${DIFFICULTY_LABEL[stats[game.id].skill]}` : ''}
                </p>
              </div>
              <div className="meta">{extra}</div>
            </button>
          )
        })}
      </div>
      <p className="home-foot">答啱題目賺星星，去家園買裝飾、養寵物。數學、語文同圖形都可以一齊練。</p>
    </section>
  )
}
