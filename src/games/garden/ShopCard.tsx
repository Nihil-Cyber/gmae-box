import { IconSprite, StarMark } from '../../components/IconSprite'
import type { ShopKind } from './ShopPanel'
import type { ShopItem } from '../../lib/garden'
import { DecoSprite, DECO_META } from './DecoSprite'
import { PetSprite, PET_BLURBS, PET_CARD_BG, PET_NAMES } from './PetSprite'
import { HatSprite, type HatKind } from './HatSprite'
import { SceneBackdrop } from './SceneBackdrop'
import { decoKind, isPetKind } from './ids'

type Props = {
  item: ShopItem
  kind: ShopKind
  owned: boolean
  active: boolean
  placed: boolean
  maxed?: boolean
  stars: number
  flashing: boolean
  shaking: boolean
  onBuy: () => void
  onUse: () => void
}

export function ShopCard({
  item,
  kind,
  owned,
  active,
  placed,
  maxed = false,
  stars,
  flashing,
  shaking,
  onBuy,
  onUse,
}: Props) {
  const short = !owned && !maxed && stars < item.cost
  const deco = kind === 'decor' ? decoKind(item.id) : null
  const zone = deco ? DECO_META[deco].zone : null
  const blurb =
    kind === 'pets' && isPetKind(item.id) ? PET_BLURBS[item.id] : deco ? DECO_META[deco].blurb : item.blurb
  const name = kind === 'pets' && isPetKind(item.id) ? PET_NAMES[item.id] : deco ? DECO_META[deco].name : item.name

  let action = (
    <button type="button" className="toy-btn toy-btn--honey" onClick={onBuy}>
      <StarMark size={16} /> {item.cost} 購買
    </button>
  )
  if (short) {
    action = (
      <button type="button" className={`toy-btn toy-btn--short ${shaking ? 'soft-shake' : ''}`} onClick={onBuy}>
        <StarMark size={16} /> {item.cost}・仲差 {item.cost - stars} 粒
      </button>
    )
  } else if (kind === 'upgrade' && maxed) {
    action = (
      <button type="button" className="toy-btn toy-btn--mint" disabled>
        已係最大
      </button>
    )
  } else if (owned && kind === 'pets') {
    action = (
      <button type="button" className={`toy-btn ${placed ? 'toy-btn--cream' : 'toy-btn--mint'}`} onClick={onUse}>
        {placed ? '收起' : '帶出嚟'}
      </button>
    )
  } else if (owned && kind === 'decor') {
    action = (
      <button type="button" className={`toy-btn ${placed ? 'toy-btn--cream' : 'toy-btn--mint'}`} onClick={onUse}>
        {placed ? '收起' : '擺出'}
      </button>
    )
  } else if (owned && kind === 'hats') {
    action = (
      <button type="button" className={`toy-btn ${placed ? 'toy-btn--cream' : 'toy-btn--mint'}`} onClick={onUse}>
        {placed ? '除低' : '戴上'}
      </button>
    )
  } else if (owned && kind === 'scenes') {
    action = (
      <button type="button" className="toy-btn toy-btn--mint" disabled={placed} onClick={onUse}>
        {placed ? '用緊' : '換上'}
      </button>
    )
  }

  return (
    <article className={`g-card ${active || placed ? 'is-active' : ''} ${flashing ? 'card-flash' : ''}`}>
      <div
        className={`g-card-art ${zone === 'sky' ? 'is-sky' : zone === 'ground' ? 'is-ground' : ''} ${kind === 'upgrade' ? 'is-upgrade' : ''} ${kind === 'hats' ? 'is-hat' : ''}`}
        style={kind === 'pets' && isPetKind(item.id) ? { background: PET_CARD_BG[item.id] } : undefined}
      >
        {zone && <span className="g-tag">{zone === 'sky' ? '天空' : '地面'}</span>}
        {kind === 'pets' && isPetKind(item.id) && <PetSprite kind={item.id} size={88} />}
        {deco && <DecoSprite kind={deco} size={78} />}
        {kind === 'hats' && <HatSprite kind={item.id as HatKind} size={84} />}
        {kind === 'scenes' && (
          <div className={`g-scene is-scene-${item.id} is-mini`} aria-hidden>
            <SceneBackdrop scene={item.id} />
          </div>
        )}
        {kind === 'upgrade' && (item.id === 'upgrade-slots' || item.id === 'upgrade-yard') && (
          <span className="g-upgrade-icon">
            <IconSprite kind={item.id} size={88} />
          </span>
        )}
        {owned && kind === 'pets' && placed && <span className="g-owned-tick">✓</span>}
        {owned && kind !== 'pets' && placed && <span className="g-placed-mark" title="用緊">✓</span>}
      </div>
      <strong>{name}</strong>
      <p>{blurb}</p>
      {action}
    </article>
  )
}
