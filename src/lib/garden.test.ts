import { describe, expect, it } from 'vitest'
import { emptyGarden } from '../types'
import {
  DECORS,
  MAX_PET_SLOTS,
  PETS,
  bathePets,
  buyLook,
  claimGift,
  clampSpot,
  defaultPetSpot,
  feedGarden,
  nextSlotCost,
  nextYardCost,
  normalizeGarden,
  tickGarden,
  wearHat,
} from './garden'

describe('garden upgrades', () => {
  it('moves a legacy activePet into placedPets', () => {
    const next = normalizeGarden({
      ...emptyGarden(),
      ownedPets: ['chick', 'rabbit'],
      activePet: 'rabbit',
    })
    expect(next.placedPets).toEqual(['rabbit'])
    expect(next.petSlots).toBe(2)
    expect(next.yardLevel).toBe(0)
    expect(next.petSpots.rabbit).toEqual(defaultPetSpot(0, 1))
  })

  it('caps placed pets by purchased slots', () => {
    const next = normalizeGarden({
      ...emptyGarden(),
      ownedPets: ['chick', 'rabbit', 'cat'],
      placedPets: ['chick', 'rabbit', 'cat'],
      petSlots: 2,
      activePet: 'cat',
    })
    expect(next.placedPets).toEqual(['chick', 'rabbit'])
    expect(next.activePet).toBe('chick')
  })

  it('defaults missing slot data to two pets at once', () => {
    const next = normalizeGarden({
      ownedPets: ['chick', 'cat'],
      ownedDecor: [],
      placedDecor: [],
      activePet: 'chick',
      hunger: 80,
      happiness: 80,
      lastTick: Date.now(),
    })
    expect(next.petSlots).toBe(2)
    expect(next.placedPets).toEqual(['chick'])
  })

  it('keeps a moved pet spot', () => {
    const next = normalizeGarden({
      ...emptyGarden(),
      ownedPets: ['chick'],
      placedPets: ['chick'],
      petSpots: { chick: { x: 22, y: 80 } },
    })
    expect(next.petSpots.chick).toEqual({ x: 22, y: 80 })
  })

  it('fills default decor spots and keeps custom ones', () => {
    const next = normalizeGarden({
      ...emptyGarden(),
      ownedDecor: ['sun', 'flower'],
      placedDecor: ['sun', 'flower'],
      decorSpots: { flower: { x: 40, y: 70 } },
    })
    expect(next.decorSpots.sun.y).toBeLessThan(40)
    expect(next.decorSpots.flower).toEqual({ x: 40, y: 70 })
  })

  it('raises a one-slot save to two pets at once', () => {
    const next = normalizeGarden({
      ...emptyGarden(),
      ownedPets: ['chick', 'rabbit'],
      placedPets: ['chick', 'rabbit'],
      petSlots: 1,
    })
    expect(next.petSlots).toBe(2)
    expect(next.placedPets).toEqual(['chick', 'rabbit'])
  })

  it('prices the next slot and yard upgrade past four pets', () => {
    expect(nextSlotCost(2)).toBe(50)
    expect(nextSlotCost(4)).toBe(50)
    expect(nextSlotCost(MAX_PET_SLOTS - 1)).toBe(50)
    expect(nextSlotCost(MAX_PET_SLOTS)).toBeNull()
    expect(nextYardCost(0)).toBe(10)
    expect(nextYardCost(3)).toBeNull()
  })

  it('lets slot upgrades grow with every pet kind', () => {
    expect(MAX_PET_SLOTS).toBe(PETS.length)
    expect(defaultPetSpot(11, 12).x).toBeGreaterThanOrEqual(10)
    expect(defaultPetSpot(11, 12).x).toBeLessThanOrEqual(90)
  })

  it('lists the sticker pets and decorations in the shop', () => {
    expect(PETS.map((item) => item.id)).toEqual([
      'chick', 'rabbit', 'cat', 'dog', 'panda', 'dragon',
      'penguin', 'frog', 'hamster', 'pig', 'turtle', 'owl',
      'fox', 'koala', 'elephant', 'lion', 'monkey', 'hedgehog', 'deer', 'unicorn',
    ])
    expect(DECORS.map((item) => item.id)).toEqual([
      'sun', 'moon', 'stars', 'rainbow', 'cloud',
      'flower', 'tree', 'mushroom', 'house', 'fountain',
      'lantern', 'balloon', 'pond', 'fence', 'berry',
      'kite', 'swing', 'bench', 'bush', 'snowman', 'pinwheel',
      'butterfly', 'airballoon', 'shootingstar', 'slide', 'picnic', 'tent', 'castle', 'campfire', 'bridge', 'mailbox', 'sandbox', 'train',
    ])
  })

  it('keeps pets on the grass', () => {
    expect(clampSpot({ x: -8, y: 9 }, 'pet').x).toBe(10)
    expect(clampSpot({ x: 50, y: 90 }, 'sky').y).toBe(34)
  })
})

describe('feedGarden', () => {
  it('spends one star and never goes below zero', () => {
    const hungry = { ...emptyGarden(), hunger: 10, happiness: 10 }
    const once = feedGarden(hungry, 1)
    expect(once.stars).toBe(0)
    expect(once.garden.hunger).toBe(38)
    const twice = feedGarden(once.garden, once.stars)
    expect(twice).toEqual(once)
  })
})

describe('garden extras', () => {
  it('fills the new fields for an old save and drops unknown looks', () => {
    const { clean, ownedHats, petHats, ownedScenes, scene, lastGift, ...old } = emptyGarden()
    expect([clean, ownedHats, petHats, scene, lastGift]).toEqual([80, [], {}, 'day', null])
    expect(normalizeGarden(old)).toMatchObject({ clean, ownedHats, petHats, ownedScenes, scene, lastGift })
    const odd = normalizeGarden({ ...old, ownedPets: ['chick'], ownedHats: ['bow', 'nope'], petHats: { chick: 'nope', cat: 'bow' }, scene: 'night' })
    expect(odd).toMatchObject({ ownedHats: ['bow'], petHats: {}, scene: 'day' })
  })

  it('gives the daily gift once a day', () => {
    const first = claimGift(emptyGarden(), 2, '2027-01-01')
    expect(first.stars).toBe(5)
    expect(claimGift(first.garden, first.stars, '2027-01-01').stars).toBe(5)
    expect(claimGift(first.garden, first.stars, '2027-01-02').stars).toBe(8)
  })

  it('never charges twice or goes below zero for hats and scenes', () => {
    expect(buyLook(emptyGarden(), 4, 'hats', 'bow').stars).toBe(4)
    const bought = buyLook(emptyGarden(), 12, 'hats', 'bow')
    expect(bought.stars).toBe(7)
    expect(buyLook(bought.garden, bought.stars, 'hats', 'bow').stars).toBe(7)
    expect(buyLook(emptyGarden(), 12, 'scenes', 'night')).toMatchObject({ stars: 0, garden: { scene: 'night' } })
  })

  it('puts a hat on and takes it off', () => {
    const base = { ...emptyGarden(), ownedPets: ['chick'], ownedHats: ['bow'] }
    const on = wearHat(base, 'chick', 'bow')
    expect(on.petHats).toEqual({ chick: 'bow' })
    expect(wearHat(on, 'chick', 'bow').petHats).toEqual({})
    expect(wearHat(base, 'cat', 'bow')).toBe(base)
  })

  it('gets dirty over time and clean again after a bath', () => {
    const now = Date.now()
    const later = tickGarden({ ...emptyGarden(), ownedPets: ['chick'], placedPets: ['chick'], lastTick: now - 10 * 3_600_000 }, now)
    expect(Math.round(later.clean)).toBe(40)
    expect(bathePets(later, now).clean).toBe(100)
  })
})
