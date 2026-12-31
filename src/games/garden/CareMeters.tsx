type Props = {
  hunger: number
  happiness: number
  clean: number
}

export function CareMeters({ hunger, happiness, clean }: Props) {
  const rows = [
    { name: '飽肚', value: hunger, tone: '' },
    { name: '開心', value: happiness, tone: 'is-happy' },
    { name: '乾淨', value: clean, tone: 'is-clean' },
  ]
  return (
    <div className="g-meters">
      {rows.map(({ name, value, tone }) => (
        <div key={name} className="g-meter">
          <span>{name}</span>
          <div className="g-meter-track">
            <b
              className={`g-meter-fill meter-fill ${tone}`}
              style={{ width: `${value}%` }}
              role="meter"
              aria-label={name}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(value)}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
