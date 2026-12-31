import type { HatKind } from './HatSprite'
import { PetSprite, PET_NAMES, type PetKind } from './PetSprite'

type Props = {
  pets: PetKind[]
  petHats: Record<string, string>
  selected: PetKind | undefined
  onSelect: (pet: PetKind) => void
}

/** 帽仔頁頂：揀邊隻寵物試戴。 */
export function HatPicker({ pets, petHats, selected, onSelect }: Props) {
  if (pets.length === 0) return <p className="g-hint">領養咗寵物，就可以幫佢戴帽仔。</p>
  return (
    <>
      <p className="g-hint">揀隻寵物，再揀頂帽。同一頂帽大家都戴得。</p>
      <div className="g-hat-pets">
        {pets.map((pet) => (
          <button
            key={pet}
            type="button"
            className={pet === selected ? 'is-on' : ''}
            aria-pressed={pet === selected}
            aria-label={`幫${PET_NAMES[pet]}揀帽仔`}
            onClick={() => onSelect(pet)}
          >
            <PetSprite kind={pet} size={68} hat={petHats[pet] as HatKind | undefined} />
          </button>
        ))}
      </div>
    </>
  )
}
