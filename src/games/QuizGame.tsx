import { useEffect, useRef, useState } from 'react'
import type { Difficulty, MissedQuestion, Question, QuizGameId, Tone } from '../types'
import { DIFFICULTY_LABEL } from '../types'
import { playCorrect, playTap, playWin, playWrong, unlockAudio } from '../lib/audio'
import { nextSkill } from '../lib/skill'
import { ORDER_JOIN } from '../lib/literacy/sentence'
import { Buddy, BuddyScene } from '../components/Buddy'
import { Confetti } from '../components/Confetti'
import { NumberPad } from '../components/NumberPad'
import { IconSprite, StarMark } from '../components/IconSprite'
import { ShapeFigure } from '../components/ShapeFigure'
import { WordPicture } from '../components/WordPicture'
import { ColumnMath } from '../components/ColumnMath'
import { K3ArtView, K3FigureView } from '../components/K3Figure'
import { FindGrid } from '../components/FindGrid'
import { TileOrder } from '../components/TileOrder'
import { speak, stopSpeaking } from '../lib/speech'

const TOTAL = 10

function sameKey(q: Question): string {
  return JSON.stringify([q.prompt, q.expression, q.picture, q.figures, q.k3, q.answer])
}

type Props = {
  gameId: QuizGameId
  title: string
  tone: Tone
  hints: Record<Difficulty, string>
  skill: Difficulty
  muted: boolean
  canEase: boolean
  playerName: string
  /** 讀寫輔助：出新題就自動讀題目。 */
  autoRead?: boolean
  /** 完局後返回掣嘅字。 */
  backLabel?: string
  makeQuestion: (difficulty: Difficulty) => Question
  reviewQueue?: MissedQuestion[]
  onBack: () => void
  onEase: () => void
  onMissed?: (question: Question) => void
  onReviewCorrect?: (id: string) => void
  onFirstTryCorrect: () => void
  onFinish: (firstTry: number, info: { eased: boolean }) => void
}

function praise(score: number, total: number, name: string): string {
  if (total > 0 && score === total) return `太厲害啦 ${name}！滿分！`
  if (score >= Math.ceil(total * 0.8)) return '好叻啊！幾乎全中！'
  if (score >= Math.ceil(total * 0.5)) return '唔錯呀，繼續加油！'
  return '慢慢嚟，多練習就會進步！'
}

export function QuizGame({
  gameId,
  title,
  tone,
  hints,
  skill,
  muted,
  canEase,
  playerName,
  autoRead = false,
  backLabel = '返主頁',
  makeQuestion,
  reviewQueue,
  onBack,
  onEase,
  onMissed,
  onReviewCorrect,
  onFirstTryCorrect,
  onFinish,
}: Props) {
  const reviewing = reviewQueue !== undefined
  const [phase, setPhase] = useState<'setup' | 'play' | 'result'>('setup')
  const [index, setIndex] = useState(0)
  const [roundQueue, setRoundQueue] = useState<MissedQuestion[]>(reviewQueue ?? [])
  const [question, setQuestion] = useState<Question>(() =>
    reviewQueue?.[0]?.question ?? makeQuestion(skill),
  )
  const [input, setInput] = useState('')
  const [tries, setTries] = useState(0)
  const [firstTry, setFirstTry] = useState(0)
  const [feedback, setFeedback] = useState<'ok' | 'bad' | 'reveal' | null>(null)
  const [shake, setShake] = useState(false)
  const [celebrate, setCelebrate] = useState(false)
  const [eased, setEased] = useState(false)
  const [roundSkill, setRoundSkill] = useState(skill)
  const seen = useRef<string[]>([])
  const explainRef = useRef<HTMLDivElement>(null)
  const roundSize = reviewing ? roundQueue.length : TOTAL

  function beep(kind: 'tap' | 'ok' | 'bad' | 'win') {
    if (muted) return
    unlockAudio()
    if (kind === 'tap') playTap()
    if (kind === 'ok') playCorrect()
    if (kind === 'bad') playWrong()
    if (kind === 'win') playWin()
  }

  function resetItem(next: Question) {
    setQuestion(next)
    setInput('')
    setTries(0)
    setFeedback(null)
    setShake(false)
  }

  function questionAt(queue: MissedQuestion[], i: number): Question {
    if (reviewing) return queue[i]!.question
    return freshQuestion()
  }

  /** 同一局盡量唔重複；題庫細到避唔到，都唔會連續兩次出同一題。 */
  function freshQuestion(): Question {
    const last = seen.current[seen.current.length - 1]
    let next = makeQuestion(skill)
    for (let i = 0; i < 30 && seen.current.includes(sameKey(next)); i += 1) {
      const other = makeQuestion(skill)
      if (sameKey(other) !== last) next = other
    }
    seen.current.push(sameKey(next))
    return next
  }

  useEffect(() => {
    if (phase !== 'play' || reviewing) return
    resetItem(freshQuestion())
    setRoundSkill(skill)
  }, [skill])

  useEffect(() => {
    if (autoRead && !muted && phase === 'play') speak(question.prompt)
  }, [autoRead, muted, phase, question])

  useEffect(() => {
    explainRef.current?.scrollIntoView({ block: 'nearest' })
  }, [feedback])

  useEffect(() => stopSpeaking, [])

  function nextQuestion(nextIndex: number, nextFirstTry: number) {
    if (nextIndex >= roundSize) {
      setFirstTry(nextFirstTry)
      setPhase('result')
      setCelebrate(true)
      beep('win')
      onFinish(nextFirstTry, { eased: reviewing ? true : eased })
      return
    }
    setIndex(nextIndex)
    const item = reviewing ? roundQueue[nextIndex] : null
    setRoundSkill(item?.skill ?? skill)
    resetItem(questionAt(roundQueue, nextIndex))
  }

  function start() {
    const queue = reviewQueue ?? []
    if (reviewing && queue.length === 0) {
      onBack()
      return
    }
    beep('tap')
    seen.current = []
    setRoundQueue(queue)
    setIndex(0)
    setRoundSkill(queue[0]?.skill ?? skill)
    setEased(false)
    resetItem(questionAt(queue, 0))
    setFirstTry(0)
    setPhase('play')
    setCelebrate(false)
  }

  function check(raw: string) {
    if (feedback === 'ok' || feedback === 'reveal') return
    const expected = String(question.answer)
    if (raw === expected || question.accept?.includes(raw)) {
      const gained = tries === 0 ? 1 : 0
      const nextFirstTry = firstTry + gained
      setFirstTry(nextFirstTry)
      setFeedback('ok')
      beep('ok')
      if (gained) onFirstTryCorrect()
      if (reviewing) onReviewCorrect?.(roundQueue[index]!.id)
      if (!question.explain) window.setTimeout(() => nextQuestion(index + 1, nextFirstTry), 750)
      return
    }

    const nextTries = tries + 1
    setTries(nextTries)
    setShake(true)
    beep('bad')
    window.setTimeout(() => setShake(false), 400)

    if (!reviewing && nextTries === 1) onMissed?.(question)

    if (nextTries >= 3) {
      setFeedback('reveal')
      if (!question.explain) window.setTimeout(() => nextQuestion(index + 1, firstTry), 1300)
      return
    }
    setFeedback('bad')
  }

  /** 長除法中途寫錯：唔再當第一次答啱，但留喺度畀佢跟提示改。 */
  function stepMistake() {
    if (feedback === 'ok' || feedback === 'reveal') return
    if (tries === 0 && !reviewing) onMissed?.(question)
    setTries((n) => n + 1)
    beep('bad')
  }

  const checkRef = useRef(check)
  const inputRef = useRef(input)

  useEffect(() => {
    checkRef.current = check
    inputRef.current = input
  })

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (phase !== 'play' || question.input !== 'number' || question.column) return
      if (event.key >= '0' && event.key <= '9') {
        setInput((cur) => {
          if (cur === '0') return event.key
          return cur.length < 4 ? cur + event.key : cur
        })
      }
      if (event.key === 'Backspace') setInput((cur) => cur.slice(0, -1))
      if (event.key === 'Enter' && inputRef.current) checkRef.current(inputRef.current)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, question.input, question.column])

  const promoted = phase === 'result' && !reviewing && !eased ? nextSkill(gameId, roundSkill) : null
  const willPromote = Boolean(promoted && firstTry >= 8)

  const done = feedback === 'ok' || feedback === 'reveal'
  const mood = feedback === 'ok' ? 'happy' : feedback ? 'oops' : 'idle'
  // 有圖或者要入數字嘅題目，旁邊有位；其他題目就同回饋排成一行。
  const buddyBeside = Boolean(question.picture) || question.input === 'number'
  const feedbackLine = (
    <div
      className={`feedback ${feedback === 'ok' ? 'ok' : ''} ${feedback === 'bad' || feedback === 'reveal' ? 'bad' : ''}`}
    >
      {feedback === 'ok' && (tries === 0 ? '第一次就答啱喇！' : '答啱喇！')}
      {feedback === 'bad' && '差少少，再諗諗！'}
      {feedback === 'reveal' && `呢題答案係 ${question.answerText ?? question.answer}`}
    </div>
  )

  return (
    <section>
      <Confetti show={celebrate} />
      <div className="shell-head">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="返回">
          <IconSprite kind="icon-back" size={26} />
        </button>
        <h2>{title}</h2>
        {phase === 'play' && (
          <div className="star-bank">
            <StarMark size={22} />
            {firstTry}
          </div>
        )}
      </div>

      {phase === 'setup' && (
        <>
          <BuddyScene game={gameId} />
          <p className="prompt">
            {reviewing
              ? reviewQueue!.length
                ? `有 ${reviewQueue!.length} 題之前答錯過，答啱就會移出清單。`
                : '而家冇錯題喇，返主頁繼續練習啦。'
              : `而家係${DIFFICULTY_LABEL[skill]}：${hints[skill]}`}
          </p>
          {!reviewing && <p className="rules">答啱夠多分就會自動升一級。太難可以調返容易啲。</p>}
          {canEase && !reviewing && (
            <button
              type="button"
              className="ghost"
              onClick={() => {
                setEased(true)
                onEase()
              }}
            >
              太難？調返容易啲
            </button>
          )}
          <button type="button" className="primary" onClick={start}>
            {reviewing && !reviewQueue?.length ? '返主頁' : '開始遊戲'}
          </button>
        </>
      )}

      {phase === 'play' && (
        <>
          <div className="progress-track">
            <div
              className={`progress-fill ${tone}`}
              style={{ width: `${((index + 1) / Math.max(1, roundSize)) * 100}%` }}
            />
          </div>
          <div className="play-meta">
            <p className="rules">
              {DIFFICULTY_LABEL[roundSkill]} · 第 {index + 1} / {roundSize} 題
            </p>
            {canEase && !reviewing && (
              <button
                type="button"
                className="ease-btn"
                disabled={feedback === 'ok' || feedback === 'reveal'}
                onClick={() => {
                  setEased(true)
                  onEase()
                }}
              >
                太難？調返容易啲
              </button>
            )}
          </div>
          <div className={`question-card ${question.column ? 'has-column' : buddyBeside ? 'with-buddy' : ''} ${shake ? 'shake' : ''}`}>
            {/* 直式題好高，對錯回饋借用題目嗰行，唔使捲落去先見到。 */}
            {question.column && feedback ? feedbackLine : <p className="prompt">{question.prompt}</p>}
            {question.speak && (
              <button
                type="button"
                className="speak-btn"
                onClick={() => speak(question.speak!, question.speakLang)}
              >
                <IconSprite kind="icon-sound" size={18} /> 讀出嚟
              </button>
            )}
            {question.figures && (
              <div className="figure-pair" aria-hidden="true">
                {question.figures.map((figure, i) => (
                  <div key={`${figure.kind}-${i}`} className="figure-tile">
                    <ShapeFigure figure={figure} />
                  </div>
                ))}
              </div>
            )}
            {question.picture && (
              <div key={`${index}-${question.picture}`} className={`picture-stage ${feedback === 'ok' ? 'cheer' : ''}`}>
                <WordPicture id={question.picture} label={question.prompt} />
              </div>
            )}
            {question.k3 && <K3FigureView figure={question.k3} label={question.prompt} />}
            {question.column && (
              <ColumnMath
                a={question.column.a}
                b={question.column.b}
                op={question.column.op}
                expected={Number(question.answer)}
                disabled={feedback === 'ok' || feedback === 'reveal'}
                revealed={feedback === 'reveal'}
                onDigit={() => {
                  if (feedback === 'bad') setFeedback(null)
                }}
                onMistake={stepMistake}
                onSubmit={(value) => check(value)}
              />
            )}
            {question.expression?.includes('⭐') && (
              <div className="star-field" role="img" aria-label="一行行嘅星星">
                {question.expression.split('\n').map((row, r) => (
                  <span key={r}>
                    {[...row].map((_, c) => (
                      <StarMark key={c} size={34} />
                    ))}
                  </span>
                ))}
              </div>
            )}
            {!question.column && question.expression && !question.expression.includes('⭐') && (
              <p
                className={`expression ${/[\u4e00-\u9fff]/.test(question.expression) ? 'han' : ''}`}
              >
                {question.expression}
              </p>
            )}
            {question.input === 'number' && !question.column && (
              <div className={`answer-box ${input ? '' : 'caret'}`}>{input}</div>
            )}
            {!question.column && buddyBeside && (
              <>
                <Buddy game={gameId} mood={mood} />
                {feedbackLine}
              </>
            )}
            {!question.column && !buddyBeside && (
              <div className="buddy-row">
                <Buddy game={gameId} mood={mood} />
                {feedbackLine}
              </div>
            )}
          </div>

          {question.input === 'number' && !question.column && (
            <NumberPad
              value={input}
              onChange={(next: string) => {
                setInput(next)
                if (feedback === 'bad') setFeedback(null)
              }}
              onSubmit={() => {
                if (!input) return
                check(input)
              }}
              disabled={feedback === 'ok' || feedback === 'reveal'}
            />
          )}

          {question.input === 'compare' && (
            <div className="compare-row">
              {(['<', '=', '>'] as const).map((symbol) => (
                <button
                  key={symbol}
                  type="button"
                  className="compare-btn"
                  disabled={feedback === 'ok' || feedback === 'reveal'}
                  onClick={() => check(symbol)}
                >
                  <span>{symbol}</span>
                  <small>
                    {symbol === '<' ? '細過' : symbol === '>' ? '大過' : '等於'}
                  </small>
                </button>
              ))}
            </div>
          )}

          {question.input === 'same' && (
            <div className="same-row">
              <button
                type="button"
                className="same-btn yes"
                disabled={feedback === 'ok' || feedback === 'reveal'}
                onClick={() => check('一樣')}
              >
                一樣
              </button>
              <button
                type="button"
                className="same-btn no"
                disabled={feedback === 'ok' || feedback === 'reveal'}
                onClick={() => check('唔同')}
              >
                唔同
              </button>
            </div>
          )}

          {question.input === 'choice' && (
            <div
              className={`choice-list ${question.choiceArt ? 'art-row' : question.twoCol || question.choices?.every((c) => c.length <= 2) ? 'two-col' : ''}`}
            >
              {question.choices?.map((choice) => {
                const art = question.choiceArt?.[choice]
                const button = (
                  <button
                    key={choice}
                    type="button"
                    className={`choice-btn ${art ? 'has-art' : choice.length <= 2 ? 'han' : ''}`}
                    disabled={feedback === 'ok' || feedback === 'reveal'}
                    onClick={() => check(choice)}
                  >
                    {art && <K3ArtView art={art} />}
                    {art ? <small>{choice}</small> : choice}
                  </button>
                )
                if (!question.choiceSpeak) return button
                return (
                  <div key={choice} className="choice-pair">
                    {button}
                    <button
                      type="button"
                      className="choice-speak"
                      aria-label={`讀出「${choice}」`}
                      onClick={() => speak(choice)}
                    >
                      <IconSprite kind="icon-sound" size={22} />
                    </button>
                  </div>
                )
              })}
            </div>
          )}

          {question.input === 'order' && question.tiles && (
            <TileOrder
              key={`${index}-${question.answer}`}
              tiles={question.tiles}
              preview={question.preview}
              need={String(question.answer).split(ORDER_JOIN).length}
              disabled={done}
              onSubmit={check}
            />
          )}

          {question.input === 'find' && question.grid && (
            <FindGrid
              key={`${index}-${question.grid.join('')}`}
              cells={question.grid}
              answer={String(question.answer)}
              revealed={feedback === 'reveal'}
              disabled={done}
              onSubmit={check}
            />
          )}

          {done && question.explain && (
            <div className="explain" ref={explainRef}>
              <p>{question.explain}</p>
              <button type="button" className="primary" onClick={() => nextQuestion(index + 1, firstTry)}>
                {index + 1 >= roundSize ? '睇成績' : '下一題'}
              </button>
            </div>
          )}
        </>
      )}

      {phase === 'result' && (
        <div className="result">
          <BuddyScene game={gameId} won line="多謝你陪我玩！" />
          <h2>{praise(firstTry, roundSize, playerName)}</h2>
          <p className="big">
            <StarMark size={28} /> {firstTry}
          </p>
          <p>
            {roundSize} 題入面，有 {firstTry} 題第一次就答啱。
          </p>
          {willPromote && promoted && (
            <p className="skill-up">升咗一級！下次係「{DIFFICULTY_LABEL[promoted]}」。</p>
          )}
          <div className="actions">
            <button type="button" className="ghost" onClick={onBack}>
              {backLabel}
            </button>
            <button type="button" className="primary" style={{ marginTop: 0 }} onClick={start}>
              再嚟一局
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
