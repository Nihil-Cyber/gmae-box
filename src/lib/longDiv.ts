import { PLACE_NAMES, type PlaceCoach } from './column'

export type LongDivStep = {
  window: number
  align: number
  place: number
  skipped: number[]
}

export type LongDivScratch = {
  digit: number
  window: number
  product: number
  remainder: number
  align: number
  status: 'ok' | 'over' | 'under'
}

export function dividendDigits(dividend: number): number[] {
  return String(Math.abs(dividend)).split('').map(Number)
}

export function longDivSteps(dividend: number, divisor: number): LongDivStep[] {
  const ds = dividendDigits(dividend)
  const steps: Omit<LongDivStep, 'place'>[] = []
  let remain = 0
  const skipped: number[] = []
  for (let i = 0; i < ds.length; i += 1) {
    remain = remain * 10 + ds[i]!
    if (remain < divisor && steps.length === 0) {
      skipped.push(ds[i]!)
      continue
    }
    steps.push({
      window: remain,
      align: i,
      skipped: steps.length === 0 ? [...skipped] : [],
    })
    remain -= Math.floor(remain / divisor) * divisor
  }
  return steps.map((step, i) => ({
    ...step,
    place: steps.length - 1 - i,
  }))
}

export function placeNumber(n: number, onesCol: number, width: number): string[] {
  const out = Array.from({ length: width }, () => '')
  const s = String(Math.abs(n))
  for (let i = 0; i < s.length; i += 1) {
    const col = onesCol - (s.length - 1 - i)
    if (col >= 0 && col < width) out[col] = s[i]!
  }
  if (n < 0) {
    const first = out.findIndex((ch) => ch !== '')
    if (first > 0) out[first - 1] = '−'
  }
  return out
}

export function longDivScratch(
  dividend: number,
  divisor: number,
  typed: string,
): LongDivScratch[] {
  const steps = longDivSteps(dividend, divisor)
  const ds = dividendDigits(dividend)
  const out: LongDivScratch[] = []
  let remain = 0
  let di = 0
  for (let s = 0; s < typed.length && s < steps.length; s += 1) {
    const step = steps[s]!
    while (di <= step.align) {
      remain = remain * 10 + ds[di]!
      di += 1
    }
    const digit = Number(typed[s])
    const product = divisor * digit
    const remainder = remain - product
    const status = product > remain ? 'over' : remainder >= divisor ? 'under' : 'ok'
    out.push({ digit, window: remain, product, remainder, align: step.align, status })
    remain = remainder
  }
  return out
}

export function longDivCoach(
  dividend: number,
  divisor: number,
  typed: string,
): PlaceCoach {
  const steps = longDivSteps(dividend, divisor)
  const need = steps.length
  const scratch = longDivScratch(dividend, divisor, typed)
  const last = scratch[scratch.length - 1]

  if (last && last.status !== 'ok') {
    const lines =
      last.status === 'over'
        ? [
            `${divisor} × ${last.digit} = ${last.product}，大過 ${last.window}，唔夠減。`,
            '撳刪除，試細啲嘅數。',
          ]
        : [
            `${divisor} × ${last.digit} = ${last.product}，${last.window} − ${last.product} = ${last.remainder}，仲可以再除。`,
            '撳刪除，試大啲嘅數。',
          ]
    return { title: '呢一步未啱', lines, speak: `呢一步未啱。${lines.join('')}` }
  }

  if (typed.length >= need) {
    return {
      title: '寫好喇',
      lines: ['每個位都寫咗。對吓長除法，睇下啱唔啱。'],
      speak: '每個位都寫咗。對吓長除法，睇下啱唔啱。',
    }
  }

  const step = steps[typed.length]!
  const name = PLACE_NAMES[step.place] ?? '呢一位'
  const side = typed.length === 0 ? '由左邊開始' : '下一位'
  const title = `第 ${typed.length + 1} 步 · ${name}（${side}黃色格）`
  const lines: string[] = []

  const lookAt =
    typed.length === 0
      ? step.window
      : last
        ? last.remainder * 10 + (dividendDigits(dividend)[step.align] ?? 0)
        : step.window

  if (typed.length === 0) {
    lines.push('除法用長除法，由左邊寫起。')
    if (step.skipped.length) {
      const head = step.skipped.join('')
      lines.push(`${divisor} 入唔入到 ${head}？入唔到，連埋後面變成 ${lookAt}。`)
    } else {
      lines.push(`先睇 ${lookAt}。${divisor} 入唔入到 ${lookAt}？入到。`)
    }
  } else if (last) {
    const brought = dividendDigits(dividend)[step.align]
    lines.push(`頭先剩 ${last.remainder}，帶落 ${brought}，而家睇 ${lookAt}。`)
  }

  lines.push(`${divisor} 乘幾多，最接近又唔超過 ${lookAt}？寫喺黃色格。`)

  return { title, lines, speak: `${title}。${lines.join('')}` }
}
