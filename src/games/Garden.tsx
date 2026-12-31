import { useMemo, useRef, useState } from 'react'
import type { GardenSpot, GardenState, Stats } from '../types'
import {
  MAX_PET_SLOTS,
  PETS,
  type ShopItem,
  GIFT_STARS,
  bathePets,
  buyLook,
  claimGift,
  clampSpot,
  dayKey,
  decorById,
  feedGarden,
  nextSlotCost,
  nextYardCost,
  normalizeGarden,
  petById,
  petMood,
  playBall,
  tickGarden,
  wearHat,
} from '../lib/garden'
import { playCorrect, playTap, playWrong, unlockAudio } from '../lib/audio'
import { CareButtons } from './garden/CareButtons'
import { CareMeters } from './garden/CareMeters'
import { GardenTabs } from './garden/GardenTabs'
import { GardenTopBar } from './garden/GardenTopBar'
import { HabitatStage } from './garden/HabitatStage'
import { PetBubble } from './garden/PetBubble'
import { ShopPanel, type ShopKind } from './garden/ShopPanel'
import { IconSprite, StarMark } from '../components/IconSprite'
import type { PetKind } from './garden/PetSprite'
import { isPetKind } from './garden/ids'
import './garden/garden.css'

type Props = {
  stats: Stats
  onBack: () => void
  onChange: (updater: (garden: GardenState, stars: number) => { garden: GardenState; stars: number }) => void
}

/** 同 garden.css 嘅 deco-leave 動畫長度一致。 */
const LEAVE_MS = 260

type Heart = { id: number; dx: number; petId: string }

export function Garden({ stats, onBack, onChange }: Props) {
  const [tab, setTab] = useState<'scene' | 'shop'>('scene')
  const [shopKind, setShopKind] = useState<ShopKind>('pets')
  const [toast, setToast] = useState('')
  const [petMoodFx, setPetMoodFx] = useState<'normal' | 'happy'>('normal')
  const [patting, setPatting] = useState(false)
  const [feeding, setFeeding] = useState(false)
  const [feedShake, setFeedShake] = useState(false)
  const [hearts, setHearts] = useState<Heart[]>([])
  const [leaving, setLeaving] = useState<string[]>([])
  const [entering, setEntering] = useState<string[]>([])
  const [flashId, setFlashId] = useState<string | null>(null)
  const [shakeId, setShakeId] = useState<string | null>(null)
  const [fx, setFx] = useState<'bath' | 'ball' | null>(null)
  const [hatPick, setHatPick] = useState<PetKind | null>(null)
  const heartSeq = useRef(0)
  const feedingRef = useRef(false)
  const garden = useMemo(() => tickGarden(stats.garden), [stats.garden])
  const placed = garden.placedPets.filter(isPetKind)
  const ownedPets = garden.ownedPets.filter(isPetKind)
  const hatPet = hatPick ?? placed[0] ?? ownedPets[0]
  const giftReady = garden.lastGift !== dayKey()
  const muted = stats.muted

  function tap() {
    if (muted) return
    unlockAudio()
    playTap()
  }

  function beep(ok: boolean) {
    if (muted) return
    unlockAudio()
    if (ok) playCorrect()
    else playWrong()
  }

  function note(text: string) {
    setToast(text)
    window.setTimeout(() => setToast(''), 1400)
  }

  function commit(updater: (g: GardenState, stars: number) => { garden: GardenState; stars: number }) {
    onChange((g, stars) => {
      const next = updater(normalizeGarden(g), stars)
      return { garden: normalizeGarden(next.garden), stars: next.stars }
    })
  }

  function buy(item: ShopItem, kind: ShopKind) {
    if (kind === 'upgrade') {
      buyUpgrade(item.id)
      return
    }
    if (stats.stars < item.cost) {
      beep(false)
      setShakeId(item.id)
      window.setTimeout(() => setShakeId(null), 400)
      note('星星唔夠呀')
      return
    }
    if (kind === 'hats' || kind === 'scenes') {
      commit((g, stars) => {
        const next = buyLook(g, stars, kind, item.id)
        // 買完帽仔即刻幫揀咗嗰隻戴上。
        if (kind !== 'hats' || !hatPet || next.stars === stars) return next
        return { ...next, garden: wearHat(next.garden, hatPet, item.id) }
      })
      setFlashId(item.id)
      window.setTimeout(() => setFlashId(null), 700)
      beep(true)
      note(`買咗${item.name}！`)
      return
    }
    commit((g, stars) => {
      if (kind === 'pets') {
        if (g.ownedPets.includes(item.id)) return { garden: g, stars }
        const canPlace = g.placedPets.length < g.petSlots
        const firstOut = g.placedPets.length === 0 && canPlace
        return {
          stars: stars - item.cost,
          garden: {
            ...g,
            ownedPets: [...g.ownedPets, item.id],
            placedPets: canPlace ? [...g.placedPets, item.id] : g.placedPets,
            activePet: canPlace ? (g.activePet ?? item.id) : g.activePet,
            hunger: firstOut ? 80 : g.hunger,
            happiness: firstOut ? 80 : g.happiness,
          },
        }
      }
      if (g.ownedDecor.includes(item.id)) return { garden: g, stars }
      return {
        stars: stars - item.cost,
        garden: {
          ...g,
          ownedDecor: [...g.ownedDecor, item.id],
          placedDecor: [...g.placedDecor, item.id],
        },
      }
    })
    if (kind === 'decor') {
      setEntering((prev) => [...prev, item.id])
      window.setTimeout(() => {
        setEntering((prev) => prev.filter((id) => id !== item.id))
      }, 520)
    }
    setFlashId(item.id)
    window.setTimeout(() => setFlashId(null), 700)
    beep(true)
    if (kind === 'pets' && garden.placedPets.length >= garden.petSlots) {
      note(`買咗${item.name}！家園位滿喇，去升級先可以帶出嚟`)
      return
    }
    note(`買咗${item.name}！`)
  }

  function buyUpgrade(id: string) {
    if (id === 'upgrade-slots') {
      const cost = nextSlotCost(garden.petSlots)
      if (cost == null) {
        note(`已經可以放出全部 ${MAX_PET_SLOTS} 款喇`)
        return
      }
      if (stats.stars < cost) {
        beep(false)
        setShakeId(id)
        window.setTimeout(() => setShakeId(null), 400)
        note('星星唔夠呀')
        return
      }
      const nextSlots = garden.petSlots + 1
      commit((g, stars) => ({
        stars: stars - cost,
        garden: { ...g, petSlots: g.petSlots + 1 },
      }))
      setFlashId(id)
      window.setTimeout(() => setFlashId(null), 700)
      beep(true)
      note(`而家可以同時 ${nextSlots} 隻一齊玩！`)
      return
    }
    if (id === 'upgrade-yard') {
      const cost = nextYardCost(garden.yardLevel)
      if (cost == null) {
        note('草地已經係最大喇')
        return
      }
      if (stats.stars < cost) {
        beep(false)
        setShakeId(id)
        window.setTimeout(() => setShakeId(null), 400)
        note('星星唔夠呀')
        return
      }
      commit((g, stars) => ({
        stars: stars - cost,
        garden: { ...g, yardLevel: g.yardLevel + 1 },
      }))
      setFlashId(id)
      window.setTimeout(() => setFlashId(null), 700)
      beep(true)
      note('家園闊咗一格！')
    }
  }

  function togglePet(id: string) {
    if (garden.placedPets.includes(id)) {
      commit((g, stars) => {
        const placedPets = g.placedPets.filter((x) => x !== id)
        return {
          stars,
          garden: { ...g, placedPets, activePet: placedPets[0] ?? null },
        }
      })
      tap()
      return
    }
    if (garden.placedPets.length >= garden.petSlots) {
      beep(false)
      note(`而家最多 ${garden.petSlots} 隻一齊玩，去商店升級啦`)
      return
    }
    commit((g, stars) => {
      const firstOut = g.placedPets.length === 0
      const placedPets = [...g.placedPets, id]
      return {
        stars,
        garden: {
          ...g,
          placedPets,
          activePet: g.activePet ?? id,
          hunger: firstOut ? 80 : g.hunger,
          happiness: firstOut ? 80 : g.happiness,
        },
      }
    })
    tap()
  }

  function movePet(id: string, spot: GardenSpot) {
    commit((g, stars) => ({
      stars,
      garden: {
        ...g,
        petSpots: { ...g.petSpots, [id]: clampSpot(spot, 'pet', g.yardLevel) },
      },
    }))
  }

  function moveDecor(id: string, spot: GardenSpot) {
    const kind = decorById(id)?.layer === 'sky' ? 'sky' : 'ground'
    commit((g, stars) => ({
      stars,
      garden: {
        ...g,
        decorSpots: { ...g.decorSpots, [id]: clampSpot(spot, kind, g.yardLevel) },
      },
    }))
  }

  function showDecor(id: string) {
    commit((g, stars) => {
      if (g.placedDecor.includes(id)) return { stars, garden: g }
      return { stars, garden: { ...g, placedDecor: [...g.placedDecor, id] } }
    })
    setEntering((prev) => [...prev, id])
    window.setTimeout(() => {
      setEntering((prev) => prev.filter((x) => x !== id))
    }, 520)
    tap()
  }

  function hideDecor(id: string) {
    if (leaving.includes(id)) return
    setLeaving((prev) => [...prev, id])
    // 商店入面同「減少動態效果」都冇離場動畫，所以用計時器收起，唔等 animationend。
    window.setTimeout(() => finishLeave(id), LEAVE_MS)
    tap()
  }

  function finishLeave(id: string) {
    setLeaving((prev) => prev.filter((x) => x !== id))
    commit((g, stars) => ({
      stars,
      garden: { ...g, placedDecor: g.placedDecor.filter((x) => x !== id) },
    }))
  }

  function feed() {
    if (placed.length === 0 || feedingRef.current) return
    if (stats.stars < 1) {
      beep(false)
      setFeedShake(true)
      window.setTimeout(() => setFeedShake(false), 400)
      note('星星唔夠呀')
      return
    }
    feedingRef.current = true
    setFeeding(true)
    window.setTimeout(() => {
      commit((g, stars) => feedGarden(g, stars))
      feedingRef.current = false
      setFeeding(false)
      setPatting(true)
      setPetMoodFx('happy')
      window.setTimeout(() => {
        setPatting(false)
        setPetMoodFx('normal')
      }, 1200)
      beep(true)
      note('好味！')
    }, 600)
  }

  function openGift() {
    commit((g, stars) => claimGift(g, stars))
    beep(true)
    note(`收到 ${GIFT_STARS} 粒星星！聽日再嚟啦`)
  }

  function act(kind: 'bath' | 'ball') {
    if (placed.length === 0 || feedingRef.current) return
    feedingRef.current = true
    tap()
    setFx(kind)
    window.setTimeout(() => {
      commit((g, stars) => ({ stars, garden: kind === 'bath' ? bathePets(g) : playBall(g) }))
      feedingRef.current = false
      setFx(null)
      setPetMoodFx('happy')
      window.setTimeout(() => setPetMoodFx('normal'), 1200)
      beep(true)
      note(kind === 'bath' ? '沖得好乾淨！' : '接到波喇！')
    }, 1500)
  }

  function applyItem(item: ShopItem) {
    if (shopKind === 'pets') togglePet(item.id)
    else if (shopKind === 'hats') {
      if (!hatPet) {
        note('領養咗寵物先可以戴帽仔')
        return
      }
      commit((g, stars) => ({ stars, garden: wearHat(g, hatPet, item.id) }))
      tap()
    } else if (shopKind === 'scenes') {
      commit((g, stars) => ({ stars, garden: { ...g, scene: item.id } }))
      tap()
    } else if (garden.placedDecor.includes(item.id)) hideDecor(item.id)
    else showDecor(item.id)
  }

  function petPlay() {
    if (placed.length === 0) return
    commit((g, stars) => ({
      stars,
      garden: {
        ...g,
        happiness: Math.min(100, g.happiness + 18),
        lastTick: Date.now(),
      },
    }))
    setPatting(true)
    setPetMoodFx('happy')
    setHearts((prev) => [
      ...prev,
      ...placed.flatMap((petId) => [
        { id: ++heartSeq.current, dx: -14, petId },
        { id: ++heartSeq.current, dx: 16, petId },
      ]),
    ])
    window.setTimeout(() => {
      setPatting(false)
      setPetMoodFx('normal')
    }, 1200)
    beep(true)
  }

  const skyItems = garden.placedDecor.filter((id) => decorById(id)?.layer === 'sky')
  const groundItems = garden.placedDecor.filter((id) => decorById(id)?.layer !== 'sky')
  const cheapest = PETS.filter((p) => !garden.ownedPets.includes(p.id)).sort((a, b) => a.cost - b.cost)[0]
  const canAdopt = Boolean(cheapest && stats.stars >= cheapest.cost)
  const names = placed.map((id) => petById(id)?.name).filter(Boolean) as string[]
  const bubbleName =
    names.length > 3
      ? `${names.length} 隻寵物`
      : names.length > 1
        ? `${names.slice(0, -1).join('、')}同${names[names.length - 1]}`
        : (names[0] ?? '寵物')

  return (
    <section className="g-shell">
      <GardenTopBar stars={stats.stars} onBack={onBack} />
      <GardenTabs tab={tab} onTab={setTab} />

      {tab === 'scene' && (
        <>
          {giftReady && (
            <button type="button" className="g-gift toy-btn toy-btn--honey" onClick={openGift}>
              <IconSprite kind="icon-gift" size={34} />
              打開今日嘅禮物
            </button>
          )}
          <HabitatStage
            scene={garden.scene}
            petHats={garden.petHats}
            fx={fx}
            happySky={garden.happiness > 70}
            yardLevel={garden.yardLevel}
            pets={placed}
            petSpots={garden.petSpots}
            decorSpots={garden.decorSpots}
            petMood={petMoodFx}
            petPatting={patting}
            wanderPaused={patting || feeding || fx !== null}
            skyItems={skyItems}
            groundItems={groundItems}
            leaving={leaving}
            entering={entering}
            hearts={hearts}
            onPet={() => petPlay()}
            onHideDecor={hideDecor}
            onMovePet={movePet}
            onMoveDecor={moveDecor}
            onHeartEnd={(id) => setHearts((prev) => prev.filter((h) => h.id !== id))}
            playerName={stats.playerName}
          />
          {(placed.length > 0 || garden.placedDecor.length > 0) && (
            <p className="g-hint">拖寵物同裝飾可以搬位；撳寵物係摸一摸，撳裝飾就收起。</p>
          )}
          {placed.length > 0 && (
            <>
              <PetBubble name={bubbleName} line={petMood(garden)} />
              <CareMeters hunger={garden.hunger} happiness={garden.happiness} clean={garden.clean} />
              <CareButtons feeding={feeding} shaking={feedShake} onPat={petPlay} onFeed={feed} onBall={() => act('ball')} onBath={() => act('bath')} />
            </>
          )}
          {placed.length === 0 && (
            <div className="g-empty-card">
              {garden.ownedPets.length > 0
                ? '寵物喺商店等你帶出嚟玩。'
                : canAdopt
                  ? (
                    <>
                      你有 <StarMark size={18} />
                      {stats.stars}，夠領養{cheapest?.name}喇！
                    </>
                  )
                  : '去玩遊戲賺星星，就可以領養啦！'}
              <button
                type="button"
                className="toy-btn toy-btn--honey"
                onClick={() => {
                  if (garden.ownedPets.length > 0 || canAdopt) {
                    setTab('shop')
                    setShopKind('pets')
                    return
                  }
                  onBack()
                }}
              >
                {garden.ownedPets.length > 0 ? '去商店帶寵物出嚟' : canAdopt ? '去商店揀寵物' : '去玩遊戲賺星星'}
              </button>
            </div>
          )}
        </>
      )}

      {tab === 'shop' && (
        <ShopPanel
          shopKind={shopKind}
          stars={stats.stars}
          ownedPets={garden.ownedPets}
          ownedDecor={garden.ownedDecor}
          placedDecor={garden.placedDecor}
          placedPets={garden.placedPets}
          ownedHats={garden.ownedHats}
          petHats={garden.petHats}
          hatPet={hatPet}
          ownedScenes={garden.ownedScenes}
          scene={garden.scene}
          petSlots={garden.petSlots}
          yardLevel={garden.yardLevel}
          flashId={flashId}
          shakeId={shakeId}
          onHatPet={setHatPick}
          onKind={setShopKind}
          onBuy={buy}
          onUse={applyItem}
        />
      )}

      {toast && <p className="g-toast toast-pop">{toast}</p>}
    </section>
  )
}
