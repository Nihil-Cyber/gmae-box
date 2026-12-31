import { useState } from 'react'
import type { Difficulty, GameId, Question, QuizGameId, Screen, Stats } from './types'
import { Home } from './components/Home'
import { SkillSettings } from './components/SkillSettings'
import { QuizGame } from './games/QuizGame'
import { SudokuGame } from './games/SudokuGame'
import { TentsGame } from './games/TentsGame'
import { Garden } from './games/Garden'
import { SmartSudokuGame } from './games/smartSudoku/SmartSudokuGame'
import { makeAddSub } from './lib/addSub'
import { makeMulDiv } from './lib/mulDiv'
import { makeK3 } from './lib/k3'
import { makeOlympiad } from './lib/olympiad'
import { makeReadChar, makeVocab } from './lib/words'
import { makeEnglish } from './lib/english'
import { makeShapes } from './lib/shapes'
import { addMissed, removeMissed } from './lib/missed'
import { sanitizePlayerName } from './lib/playerName'
import { LiteracyHub } from './games/LiteracyHub'
import { WriteGame } from './games/WriteGame'
import { literacyGame } from './lib/literacy'
import { QUIZ_TITLES, canEase, nextSkill, shouldPromote, stepSkill } from './lib/skill'
import { normalizeGarden, tickGarden } from './lib/garden'
import { loadStats, saveStats } from './lib/storage'
import { unlockAudio } from './lib/audio'

const QUIZ_IDS = Object.keys(QUIZ_TITLES) as QuizGameId[]

function localDay(offset = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const ADD_HINTS = {
  easy: '單數加減，例如 3 + 5、9 − 4',
  medium: '20 以內加減；雙位數用直式，由個位寫起',
  hard: '雙位數直式加減，唔使進位／借位，由個位寫起',
  expert: '雙位數直式加減，有進位／借位，由個位寫起',
}

const MUL_HINTS = {
  easy: '1 到 10 嘅乘數表',
  medium: '1 到 10 乘法；雙位數除法用長除法，由左邊寫起',
  hard: '雙位數直式乘、長除法；乘法個位唔使進位',
  expert: '雙位數直式乘、長除法；乘法有進位',
}

const OLY_HINTS = {
  easy: '搵規律、填空、簡單應用題',
  medium: '乘法應用、排隊推理、比較大小',
  hard: '雞兔同籠、巧算、兩步應用題',
  expert: '雞兔同籠、巧算、兩步應用題',
}

const K3_HINTS = {
  easy: '20 以內加減、單雙數、影子、規律',
  medium: '應用題、數方塊、排隊、睇鐘',
  hard: '天平、迷宮、轉圈、視角同平行線',
  expert: '天平、迷宮、轉圈、視角同平行線',
}

const READ_HINTS = {
  easy: '日常單字，睇圖認字',
  medium: '更多生活用字',
  hard: '辨認相似字，好似土同士',
  expert: '辨認相似字，好似土同士',
}

const VOCAB_HINTS = {
  easy: '太陽、蘋果呢類常見詞',
  medium: '學校、朋友等詞語',
  hard: '較長詞語，仲要填缺字',
  expert: '較長詞語，仲要填缺字',
}

const ENGLISH_HINTS = {
  easy: '三個字母嘅短字，例如 cat、dog、sun',
  medium: '四個字母嘅字，仲會考英文字係咩意思',
  hard: '長啲嘅字，仲要搵返漏咗嘅字母',
  expert: '長啲嘅字，仲要搵返漏咗嘅字母',
}

const SHAPE_HINTS = {
  easy: '兩個圖形一模一樣定明顯唔同',
  medium: '同一個圖形可能轉咗方向',
  hard: '好似嘅圖形要睇真啲',
  expert: '好似嘅圖形要睇真啲',
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [stats, setStats] = useState<Stats>(() => loadStats())

  function commit(updater: (prev: Stats) => Stats) {
    setStats((prev) => {
      const next = updater(prev)
      saveStats(next)
      return next
    })
  }

  function finishRound(game: QuizGameId, firstTry: number, info: { eased: boolean }) {
    commit((prev) => {
      const current = prev[game]
      let skill = current.skill
      if (!info.eased && shouldPromote(firstTry)) {
        skill = nextSkill(game, skill) ?? skill
      }
      return {
        ...prev,
        [game]: { ...current, rounds: current.rounds + 1, skill },
      }
    })
  }

  function changeSkill(game: QuizGameId, delta: number) {
    commit((prev) => ({
      ...prev,
      [game]: { ...prev[game], skill: stepSkill(game, prev[game].skill, delta) },
    }))
  }

  function firstTryCorrect(game: QuizGameId) {
    commit((prev) => ({
      ...prev,
      stars: prev.stars + 1,
      [game]: {
        ...prev[game],
        firstTry: prev[game].firstTry + 1,
        questions: prev[game].questions + 1,
      },
    }))
  }

  function winSudoku(bonus: number) {
    commit((prev) => ({
      ...prev,
      stars: prev.stars + bonus,
      sudoku: { wins: prev.sudoku.wins + 1 },
    }))
  }

  function winTents(bonus: number) {
    commit((prev) => ({
      ...prev,
      stars: prev.stars + bonus,
      tents: { wins: prev.tents.wins + 1 },
    }))
  }

  function winSmartSudoku(info: { difficulty: Difficulty; seconds: number }) {
    commit((prev) => {
      const today = localDay()
      const last = prev.smartSudoku.lastWinDay
      const streak =
        last === today ? Math.max(1, prev.smartSudoku.streak) : last === localDay(-1) ? prev.smartSudoku.streak + 1 : 1
      const bonus = info.difficulty === 'hard' ? 5 : info.difficulty === 'medium' ? 4 : 3
      const bestTime =
        prev.smartSudoku.bestTime == null
          ? info.seconds
          : Math.min(prev.smartSudoku.bestTime, info.seconds)
      return {
        ...prev,
        stars: prev.stars + bonus,
        smartSudoku: {
          ...prev.smartSudoku,
          completed: prev.smartSudoku.completed + 1,
          easy: prev.smartSudoku.easy + (info.difficulty === 'easy' ? 1 : 0),
          medium: prev.smartSudoku.medium + (info.difficulty === 'medium' ? 1 : 0),
          hard: prev.smartSudoku.hard + (info.difficulty === 'hard' ? 1 : 0),
          streak,
          lastWinDay: today,
          bestTime,
        },
      }
    })
  }

  function recordSmartHint() {
    commit((prev) => ({
      ...prev,
      smartSudoku: { ...prev.smartSudoku, hintsUsed: prev.smartSudoku.hintsUsed + 1 },
    }))
  }

  function renamePlayer(name: string) {
    commit((prev) => ({ ...prev, playerName: sanitizePlayerName(name) }))
  }

  function recordMissed(game: QuizGameId, question: Question) {
    commit((prev) => ({
      ...prev,
      missed: addMissed(prev.missed, { game, skill: prev[game].skill, question }),
    }))
  }

  function clearMissed(id: string) {
    commit((prev) => ({ ...prev, missed: removeMissed(prev.missed, id) }))
  }

  function openGarden() {
    unlockAudio()
    commit((prev) => ({ ...prev, garden: tickGarden(prev.garden) }))
    setScreen('garden')
  }

  function toggleReadingAid() {
    commit((prev) => ({ ...prev, readingAid: !prev.readingAid }))
  }

  function finishWriting() {
    commit((prev) => ({
      ...prev,
      stars: prev.stars + 1,
      writing: { chars: prev.writing.chars + 1 },
    }))
  }

  const literacy = literacyGame(screen)

  return (
    <div className={`app ${stats.readingAid ? 'reading-aid' : ''}`}>
      {screen === 'home' && (
        <Home
          stats={stats}
          onPlay={(id: GameId) => {
            unlockAudio()
            setScreen(id)
          }}
          onGarden={openGarden}
          onSkill={() => setScreen('skill')}
          onReview={() => setScreen('review')}
          onLiteracy={() => setScreen('literacy')}
          onToggleMute={() => commit((prev) => ({ ...prev, muted: !prev.muted }))}
        />
      )}

      {screen === 'skill' && (
        <SkillSettings
          skills={Object.fromEntries(QUIZ_IDS.map((id) => [id, stats[id].skill])) as Record<QuizGameId, Difficulty>}
          readingAid={stats.readingAid}
          onReadingAid={toggleReadingAid}
          playerName={stats.playerName}
          onName={renamePlayer}
          onStep={changeSkill}
          onClose={() => setScreen('home')}
        />
      )}

      {screen === 'literacy' && (
        <LiteracyHub
          stats={stats}
          onPlay={(id) => {
            unlockAudio()
            setScreen(id)
          }}
          onReadingAid={toggleReadingAid}
          onBack={() => setScreen('home')}
        />
      )}

      {literacy && (
        <QuizGame
          key={literacy.id}
          gameId={literacy.id}
          title={literacy.title}
          tone={literacy.tone}
          hints={literacy.hints}
          skill={stats[literacy.id].skill}
          muted={stats.muted}
          canEase={canEase(literacy.id, stats[literacy.id].skill)}
          playerName={stats.playerName}
          autoRead={stats.readingAid}
          backLabel="返加油站"
          makeQuestion={literacy.make}
          onBack={() => setScreen('literacy')}
          onEase={() => changeSkill(literacy.id, -1)}
          onMissed={(question) => recordMissed(literacy.id, question)}
          onFirstTryCorrect={() => firstTryCorrect(literacy.id)}
          onFinish={(score, info) => finishRound(literacy.id, score, info)}
        />
      )}

      {screen === 'write' && (
        <WriteGame
          muted={stats.muted}
          playerName={stats.playerName}
          onBack={() => setScreen('literacy')}
          onChar={finishWriting}
        />
      )}

      {screen === 'addsub' && (
        <QuizGame
          gameId="addsub"
          title="加加減減"
          tone="mint"
          hints={ADD_HINTS}
          skill={stats.addsub.skill}
          muted={stats.muted}
          canEase={canEase('addsub', stats.addsub.skill)}
          playerName={stats.playerName}
          autoRead={stats.readingAid}
          makeQuestion={makeAddSub}
          onBack={() => setScreen('home')}
          onEase={() => changeSkill('addsub', -1)}
          onMissed={(question) => recordMissed('addsub', question)}
          onFirstTryCorrect={() => firstTryCorrect('addsub')}
          onFinish={(score, info) => finishRound('addsub', score, info)}
        />
      )}

      {screen === 'muldiv' && (
        <QuizGame
          gameId="muldiv"
          title="乘乘除除"
          tone="coral"
          hints={MUL_HINTS}
          skill={stats.muldiv.skill}
          muted={stats.muted}
          canEase={canEase('muldiv', stats.muldiv.skill)}
          playerName={stats.playerName}
          autoRead={stats.readingAid}
          makeQuestion={makeMulDiv}
          onBack={() => setScreen('home')}
          onEase={() => changeSkill('muldiv', -1)}
          onMissed={(question) => recordMissed('muldiv', question)}
          onFirstTryCorrect={() => firstTryCorrect('muldiv')}
          onFinish={(score, info) => finishRound('muldiv', score, info)}
        />
      )}

      {screen === 'olympiad' && (
        <QuizGame
          gameId="olympiad"
          title="奧數挑戰"
          tone="grape"
          hints={OLY_HINTS}
          skill={stats.olympiad.skill}
          muted={stats.muted}
          canEase={canEase('olympiad', stats.olympiad.skill)}
          playerName={stats.playerName}
          autoRead={stats.readingAid}
          makeQuestion={(difficulty) => makeOlympiad(difficulty, stats.playerName)}
          onBack={() => setScreen('home')}
          onEase={() => changeSkill('olympiad', -1)}
          onMissed={(question) => recordMissed('olympiad', question)}
          onFirstTryCorrect={() => firstTryCorrect('olympiad')}
          onFinish={(score, info) => finishRound('olympiad', score, info)}
        />
      )}

      {screen === 'k3math' && (
        <QuizGame
          gameId="k3math"
          title="K3 數學樂園"
          tone="amber"
          hints={K3_HINTS}
          skill={stats.k3math.skill}
          muted={stats.muted}
          canEase={canEase('k3math', stats.k3math.skill)}
          playerName={stats.playerName}
          autoRead={stats.readingAid}
          makeQuestion={(difficulty) => makeK3(difficulty, stats.playerName)}
          onBack={() => setScreen('home')}
          onEase={() => changeSkill('k3math', -1)}
          onMissed={(question) => recordMissed('k3math', question)}
          onFirstTryCorrect={() => firstTryCorrect('k3math')}
          onFinish={(score, info) => finishRound('k3math', score, info)}
        />
      )}

      {screen === 'readchar' && (
        <QuizGame
          gameId="readchar"
          title="認一認字"
          tone="rose"
          hints={READ_HINTS}
          skill={stats.readchar.skill}
          muted={stats.muted}
          canEase={canEase('readchar', stats.readchar.skill)}
          playerName={stats.playerName}
          autoRead={stats.readingAid}
          makeQuestion={makeReadChar}
          onBack={() => setScreen('home')}
          onEase={() => changeSkill('readchar', -1)}
          onMissed={(question) => recordMissed('readchar', question)}
          onFirstTryCorrect={() => firstTryCorrect('readchar')}
          onFinish={(score, info) => finishRound('readchar', score, info)}
        />
      )}

      {screen === 'vocab' && (
        <QuizGame
          gameId="vocab"
          title="單字配對"
          tone="amber"
          hints={VOCAB_HINTS}
          skill={stats.vocab.skill}
          muted={stats.muted}
          canEase={canEase('vocab', stats.vocab.skill)}
          playerName={stats.playerName}
          autoRead={stats.readingAid}
          makeQuestion={makeVocab}
          onBack={() => setScreen('home')}
          onEase={() => changeSkill('vocab', -1)}
          onMissed={(question) => recordMissed('vocab', question)}
          onFirstTryCorrect={() => firstTryCorrect('vocab')}
          onFinish={(score, info) => finishRound('vocab', score, info)}
        />
      )}

      {screen === 'english' && (
        <QuizGame
          gameId="english"
          title="英文認字"
          tone="sky"
          hints={ENGLISH_HINTS}
          skill={stats.english.skill}
          muted={stats.muted}
          canEase={canEase('english', stats.english.skill)}
          playerName={stats.playerName}
          autoRead={stats.readingAid}
          makeQuestion={makeEnglish}
          onBack={() => setScreen('home')}
          onEase={() => changeSkill('english', -1)}
          onMissed={(question) => recordMissed('english', question)}
          onFirstTryCorrect={() => firstTryCorrect('english')}
          onFinish={(score, info) => finishRound('english', score, info)}
        />
      )}

      {screen === 'shapes' && (
        <QuizGame
          gameId="shapes"
          title="圖形一樣"
          tone="teal"
          hints={SHAPE_HINTS}
          skill={stats.shapes.skill}
          muted={stats.muted}
          canEase={canEase('shapes', stats.shapes.skill)}
          playerName={stats.playerName}
          autoRead={stats.readingAid}
          makeQuestion={makeShapes}
          onBack={() => setScreen('home')}
          onEase={() => changeSkill('shapes', -1)}
          onMissed={(question) => recordMissed('shapes', question)}
          onFirstTryCorrect={() => firstTryCorrect('shapes')}
          onFinish={(score, info) => finishRound('shapes', score, info)}
        />
      )}

      {screen === 'sudoku' && (
        <SudokuGame
          muted={stats.muted}
          playerName={stats.playerName}
          onBack={() => setScreen('home')}
          onWin={winSudoku}
        />
      )}

      {screen === 'tents' && (
        <TentsGame
          muted={stats.muted}
          playerName={stats.playerName}
          onBack={() => setScreen('home')}
          onWin={winTents}
        />
      )}

      {screen === 'smartSudoku' && (
        <SmartSudokuGame
          muted={stats.muted}
          playerName={stats.playerName}
          progress={stats.smartSudoku}
          onBack={() => setScreen('home')}
          onToggleMute={() => commit((prev) => ({ ...prev, muted: !prev.muted }))}
          onWin={winSmartSudoku}
          onHintUsed={recordSmartHint}
        />
      )}

      {screen === 'review' && (
        <QuizGame
          gameId={stats.missed[0]?.game ?? 'addsub'}
          title="再練一次"
          tone="sky"
          hints={ADD_HINTS}
          skill={stats.missed[0]?.skill ?? 'easy'}
          muted={stats.muted}
          canEase={false}
          playerName={stats.playerName}
          autoRead={stats.readingAid}
          makeQuestion={() => stats.missed[0]?.question ?? makeAddSub('easy')}
          reviewQueue={stats.missed}
          onBack={() => setScreen('home')}
          onEase={() => undefined}
          onReviewCorrect={clearMissed}
          onFirstTryCorrect={() => commit((prev) => ({ ...prev, stars: prev.stars + 1 }))}
          onFinish={() => undefined}
        />
      )}

      {screen === 'garden' && (
        <Garden
          stats={stats}
          onBack={() => setScreen('home')}
          onChange={(updater) => {
            commit((prev) => {
              const next = updater(prev.garden, prev.stars)
              return { ...prev, garden: normalizeGarden(next.garden), stars: next.stars }
            })
          }}
        />
      )}
    </div>
  )
}
