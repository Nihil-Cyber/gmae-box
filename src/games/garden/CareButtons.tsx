import { IconSprite, StarMark } from '../../components/IconSprite'

type Props = {
  feeding: boolean
  shaking: boolean
  onPat: () => void
  onFeed: () => void
  onBall: () => void
  onBath: () => void
}

export function CareButtons({ feeding, shaking, onPat, onFeed, onBall, onBath }: Props) {
  return (
    <div className="g-care">
      <button type="button" className="toy-btn toy-btn--cream" onClick={onPat}>
        摸一摸
      </button>
      <button
        type="button"
        className={`toy-btn toy-btn--honey ${shaking ? 'soft-shake' : ''}`}
        onClick={onFeed}
      >
        餵零食
        <span className="g-star-chip">
          <StarMark size={14} />
          1
        </span>
      </button>
      <button type="button" className="toy-btn toy-btn--mint" onClick={onBall}>
        拋波仔
      </button>
      <button type="button" className="toy-btn toy-btn--sky" onClick={onBath}>
        沖個涼
      </button>
      {feeding && (
        <span className="g-snack snack-x" aria-hidden>
          <span className="snack-y">
            <IconSprite kind="icon-cookie" size={36} />
          </span>
        </span>
      )}
    </div>
  )
}
