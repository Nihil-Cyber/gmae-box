const STARS = [[8, 12], [20, 30], [34, 8], [47, 22], [61, 10], [72, 28], [84, 14], [93, 34], [14, 44], [56, 38]]
const FLAKES = [6, 17, 29, 41, 52, 64, 75, 86, 95]

/** 家園背景：山坡同每個場景自己嘅點綴。商店預覽都用同一套。 */
export function SceneBackdrop({ scene }: { scene: string }) {
  return (
    <>
      {scene === 'night' &&
        STARS.map(([x, y], i) => (
          <i key={x} className="g-twinkle" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.35}s` }} />
        ))}
      {scene === 'sunset' && <div className="g-low-sun" />}
      <div className="g-hill g-hill-far" />
      <div className="g-hill g-hill-mid" />
      <div className="g-hill g-hill-near" />
      {scene === 'snow' &&
        FLAKES.map((x, i) => (
          <i key={x} className="g-flake" style={{ left: `${x}%`, top: `${(i * 37) % 60}%`, animationDelay: `${-i * 1.1}s` }} />
        ))}
    </>
  )
}
