import type { BasicDifficulty } from '../types'

export type WriteItem = { char: string; word: string; tip: string }

export const WRITE_ITEMS: Record<BasicDifficulty, WriteItem[]> = {
  easy: [
    { char: '人', word: '人們', tip: '一撇一捺，好似企住嘅人' },
    { char: '口', word: '開口', tip: '四四方方，好似張開嘴' },
    { char: '日', word: '生日', tip: '方框入面一橫' },
    { char: '山', word: '高山', tip: '中間最高' },
    { char: '大', word: '大小', tip: '一個人打開雙手' },
    { char: '木', word: '樹木', tip: '一橫一直，加兩邊樹枝' },
    { char: '手', word: '洗手', tip: '三層橫畫，中間有鉤' },
    { char: '田', word: '田地', tip: '方框入面有個十字' },
  ],
  medium: [
    { char: '明', word: '明天', tip: '左邊「日」，右邊「月」' },
    { char: '休', word: '休息', tip: '左邊人，右邊木：人挨住樹唞' },
    { char: '男', word: '男孩', tip: '上面「田」，下面「力」' },
    { char: '花', word: '花朵', tip: '上面草花頭，下面「化」' },
    { char: '河', word: '河水', tip: '左邊三點水，右邊「可」' },
    { char: '星', word: '星星', tip: '上面「日」，下面「生」' },
    { char: '林', word: '樹林', tip: '兩個「木」並排，左邊窄啲' },
    { char: '地', word: '草地', tip: '左邊「土」，右邊「也」' },
  ],
  hard: [
    { char: '橋', word: '大橋', tip: '左邊「木」，右邊「喬」' },
    { char: '燈', word: '電燈', tip: '左邊「火」，右邊「登」' },
    { char: '跑', word: '跑步', tip: '左邊「足」，右邊「包」' },
    { char: '清', word: '清水', tip: '左邊三點水，右邊「青」' },
    { char: '唱', word: '唱歌', tip: '左邊「口」，右邊兩個「日」疊埋' },
    { char: '媽', word: '媽媽', tip: '左邊「女」，右邊「馬」' },
    { char: '雷', word: '打雷', tip: '上面「雨」，下面「田」' },
    { char: '海', word: '大海', tip: '左邊三點水，右邊「每」' },
  ],
}

function near(mask: readonly boolean[], size: number, x: number, y: number, r: number): boolean {
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      const xx = x + dx
      const yy = y + dy
      if (xx < 0 || yy < 0 || xx >= size || yy >= size) continue
      if (mask[yy * size + xx]) return true
    }
  }
  return false
}

/** covered：範字有幾多被描到；stray：寫出界嘅比例。 */
export function traceScore(
  template: readonly boolean[],
  drawn: readonly boolean[],
  size: number,
  radius = 2,
): { covered: number; stray: number } {
  let ink = 0
  let hit = 0
  let mine = 0
  let out = 0
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = y * size + x
      if (template[i]) {
        ink += 1
        if (near(drawn, size, x, y, radius)) hit += 1
      }
      if (drawn[i]) {
        mine += 1
        if (!near(template, size, x, y, radius)) out += 1
      }
    }
  }
  return { covered: ink ? hit / ink : 0, stray: mine ? out / mine : 0 }
}

export function traceResult(score: { covered: number; stray: number }): 'ok' | 'missing' | 'stray' {
  if (score.covered < 0.8) return 'missing'
  if (score.stray > 0.3) return 'stray'
  return 'ok'
}
