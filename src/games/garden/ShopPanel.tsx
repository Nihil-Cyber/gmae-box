import {
  DECORS,
  HATS,
  MAX_PET_SLOTS,
  MAX_YARD_LEVEL,
  PETS,
  SCENES,
  SLOT_COST,
  nextSlotCost,
  nextYardCost,
  type ShopItem,
} from '../../lib/garden'
import { HatPicker } from './HatPicker'
import { ShopCard } from './ShopCard'
import { isPetKind } from './ids'
import type { PetKind } from './PetSprite'

export type ShopKind = 'pets' | 'decor' | 'hats' | 'scenes' | 'upgrade'

const TABS: { id: ShopKind; name: string }[] = [
  { id: 'pets', name: '寵物' },
  { id: 'decor', name: '裝飾' },
  { id: 'hats', name: '帽仔' },
  { id: 'scenes', name: '背景' },
  { id: 'upgrade', name: '升級' },
]

type Props = {
  shopKind: ShopKind
  stars: number
  ownedPets: string[]
  ownedDecor: string[]
  placedDecor: string[]
  placedPets: string[]
  ownedHats: string[]
  petHats: Record<string, string>
  hatPet: PetKind | undefined
  ownedScenes: string[]
  scene: string
  petSlots: number
  yardLevel: number
  flashId: string | null
  shakeId: string | null
  onHatPet: (pet: PetKind) => void
  onKind: (kind: ShopKind) => void
  onBuy: (item: ShopItem, kind: ShopKind) => void
  onUse: (item: ShopItem) => void
}

export function ShopPanel({
  shopKind,
  stars,
  ownedPets,
  ownedDecor,
  placedDecor,
  placedPets,
  ownedHats,
  petHats,
  hatPet,
  ownedScenes,
  scene,
  petSlots,
  yardLevel,
  flashId,
  shakeId,
  onHatPet,
  onKind,
  onBuy,
  onUse,
}: Props) {
  const slotCost = nextSlotCost(petSlots) ?? SLOT_COST
  const yardCost = nextYardCost(yardLevel) ?? 28
  const upgrades: ShopItem[] = [
    {
      id: 'upgrade-slots',
      name: '多一隻位',
      emoji: '🐾',
      cost: slotCost,
      blurb:
        petSlots >= MAX_PET_SLOTS
          ? `有 ${MAX_PET_SLOTS} 款寵物，已經可以一齊放出嚟`
          : `而家 ${petSlots} 隻 → 買完可以 ${petSlots + 1} 隻一齊玩`,
    },
    {
      id: 'upgrade-yard',
      name: '家園擴建',
      emoji: '🌿',
      cost: yardCost,
      blurb:
        yardLevel >= MAX_YARD_LEVEL
          ? '草地已經係最大喇'
          : `草地同天空闊一格（${yardLevel} → ${yardLevel + 1}）`,
    },
  ]
  const items: readonly ShopItem[] = { pets: PETS, decor: DECORS, hats: HATS, scenes: SCENES, upgrade: upgrades }[shopKind]
  const owned = { pets: ownedPets, decor: ownedDecor, hats: ownedHats, scenes: ownedScenes, upgrade: null }[shopKind]
  const inUse: string[] = {
    pets: placedPets,
    decor: placedDecor,
    hats: hatPet && petHats[hatPet] ? [petHats[hatPet]] : [],
    scenes: [scene],
    upgrade: [],
  }[shopKind]

  return (
    <div>
      <div className="g-awning" aria-hidden />
      <div className="g-shop">
        <div className="g-subtabs is-five">
          {TABS.map(({ id, name }) => (
            <button key={id} type="button" className={shopKind === id ? 'is-on' : ''} onClick={() => onKind(id)}>
              {name}
            </button>
          ))}
        </div>
        {owned && (
          <p className="g-count">
            收集咗 {owned.length} / {items.length}
          </p>
        )}
        {shopKind === 'hats' && (
          <HatPicker pets={ownedPets.filter(isPetKind)} petHats={petHats} selected={hatPet} onSelect={onHatPet} />
        )}
        <div className="g-shop-grid">
          {items.map((item) => {
            const maxed =
              shopKind === 'upgrade' &&
              ((item.id === 'upgrade-slots' && petSlots >= MAX_PET_SLOTS) ||
                (item.id === 'upgrade-yard' && yardLevel >= MAX_YARD_LEVEL))
            return (
              <ShopCard
                key={item.id}
                item={item}
                kind={shopKind}
                owned={Boolean(owned?.includes(item.id))}
                active={false}
                placed={inUse.includes(item.id)}
                maxed={maxed}
                stars={stars}
                flashing={flashId === item.id}
                shaking={shakeId === item.id}
                onBuy={() => onBuy(item, shopKind)}
                onUse={() => onUse(item)}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
