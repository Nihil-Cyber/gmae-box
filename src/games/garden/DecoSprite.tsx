// 我嘅家園 · 裝飾（純 SVG）
// 用法：<DecoSprite kind="flower" size={64} />
import type { JSX } from 'react';

export type DecoKind =
  | 'sun' | 'moon' | 'stars' | 'rainbow' | 'cloud'
  | 'flower' | 'tree' | 'mushroom' | 'house' | 'fountain'
  | 'lantern' | 'balloon' | 'pond' | 'fence' | 'fruittree'
  | 'kite' | 'swing' | 'bench' | 'bush' | 'snowman' | 'pinwheel'
  | 'butterfly' | 'airballoon' | 'shootingstar' | 'slide' | 'picnic' | 'tent' | 'castle' | 'campfire' | 'bridge' | 'mailbox' | 'sandbox' | 'train';

export type DecoZone = 'sky' | 'ground';

export const DECO_META: Record<DecoKind, { name: string; zone: DecoZone; blurb: string }> = {
  sun:       { name: '太陽', zone: 'sky',    blurb: '暖笠笠照住大家' },
  moon:      { name: '月亮', zone: 'sky',    blurb: '夜晚陪你瞓覺' },
  stars:     { name: '星空', zone: 'sky',    blurb: '一閃一閃亮晶晶' },
  rainbow:   { name: '彩虹', zone: 'sky',    blurb: '落完雨就出現' },
  cloud:     { name: '白雲', zone: 'sky',    blurb: '軟綿綿咁飄' },
  flower:    { name: '小花', zone: 'ground', blurb: '令草地香噴噴' },
  tree:      { name: '大樹', zone: 'ground', blurb: '俾大家遮太陽' },
  mushroom:  { name: '蘑菇', zone: 'ground', blurb: '細細粒，好得意' },
  house:     { name: '小屋', zone: 'ground', blurb: '寵物可以返屋企' },
  fountain:  { name: '噴泉', zone: 'ground', blurb: '水花跳跳舞' },
  lantern:   { name: '燈籠', zone: 'ground', blurb: '夜晚都光猛猛' },
  balloon:   { name: '氣球', zone: 'ground', blurb: '輕飄飄，好開心' },
  pond:      { name: '小池', zone: 'ground', blurb: '小魚喺度游水' },
  fence:     { name: '木欄', zone: 'ground', blurb: '圍住我哋嘅花園' },
  fruittree: { name: '果樹', zone: 'ground', blurb: '結滿香甜果子' },
  kite:      { name: '風箏', zone: 'sky',    blurb: '飛上天，尾巴甩甩' },
  swing:     { name: '鞦韆', zone: 'ground', blurb: '蕩嚟蕩去好開心' },
  bench:     { name: '長櫈', zone: 'ground', blurb: '坐低唞一唞' },
  bush:      { name: '莓果樹叢', zone: 'ground', blurb: '結滿紅莓果' },
  snowman:   { name: '雪人', zone: 'ground', blurb: '冬天一齊堆雪' },
  pinwheel:  { name: '風車', zone: 'ground', blurb: '風一吹就轉' },
  butterfly: { name: '蝴蝶', zone: 'sky', blurb: '拍拍翼，飛嚟飛去' },
  airballoon: { name: '熱氣球', zone: 'sky', blurb: '帶你飛上天空' },
  shootingstar: { name: '流星', zone: 'sky', blurb: '快啲許個願' },
  slide: { name: '滑梯', zone: 'ground', blurb: '咻一聲滑落嚟' },
  picnic: { name: '野餐墊', zone: 'ground', blurb: '一齊食茶點' },
  tent: { name: '帳幕', zone: 'ground', blurb: '入去講故仔' },
  castle: { name: '城堡', zone: 'ground', blurb: '公主同王子住呢度' },
  campfire: { name: '營火', zone: 'ground', blurb: '圍埋一齊暖笠笠' },
  bridge: { name: '小橋', zone: 'ground', blurb: '行過去探朋友' },
  mailbox: { name: '郵箱', zone: 'ground', blurb: '今日有冇信呀？' },
  sandbox: { name: '沙池', zone: 'ground', blurb: '砌個沙堡壘' },
  train: { name: '小火車', zone: 'ground', blurb: '嘟嘟！開車喇' },
};

const DRAW: Record<DecoKind, () => JSX.Element> = {
  sun: () => (
    <>
      <circle cx="50" cy="50" r="42" fill="#F7C948" opacity="0.2" />
      <path d="M50 8 v8 M50 84 v8 M8 50 h8 M84 50 h8 M20 20 l6 6 M74 74 l6 6 M80 20 l-6 6 M20 80 l6 -6" stroke="#F2B632" strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="50" r="24" fill="#F7C948" />
      <ellipse cx="42" cy="41" rx="8" ry="5" fill="#FFFFFF" opacity="0.45" transform="rotate(-30 42 41)" />
      <path d="M38 49 Q42 45 46 49 M54 49 Q58 45 62 49 M43 56 Q50 62 57 56" stroke="#B5701F" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <ellipse cx="37" cy="57" rx="3.5" ry="2" fill="#F29A7A" opacity="0.8" />
      <ellipse cx="63" cy="57" rx="3.5" ry="2" fill="#F29A7A" opacity="0.8" />
    </>
  ),
  cloud: () => (
    <>
      <path d="M22 66 C10 66 10 50 22 50 C22 36 42 32 48 44 C54 34 72 36 72 50 C86 48 90 66 78 66 Z" fill="#FFFFFF" />
      <path d="M18 61 C30 65 70 65 84 61 C86 64 82 66 78 66 L22 66 C19 66 17 64 18 61 Z" fill="#DCE9EF" />
    </>
  ),
  rainbow: () => (
    <>
      <g fill="none" strokeLinecap="round" strokeWidth="7">
      <path d="M14 74 A36 36 0 0 1 86 74" stroke="#F08A6E" />
      <path d="M21 74 A29 29 0 0 1 79 74" stroke="#F7C948" />
      <path d="M28 74 A22 22 0 0 1 72 74" stroke="#8CC89B" />
      <path d="M35 74 A15 15 0 0 1 65 74" stroke="#8EC5E0" />
      </g>
      <ellipse cx="18" cy="77" rx="13" ry="7" fill="#FFFFFF" />
      <circle cx="14" cy="72" r="6" fill="#FFFFFF" />
      <ellipse cx="82" cy="77" rx="13" ry="7" fill="#FFFFFF" />
      <circle cx="86" cy="72" r="6" fill="#FFFFFF" />
    </>
  ),
  flower: () => (
    <>
      <ellipse cx="50" cy="92" rx="22" ry="4" fill="#2B2118" opacity="0.12" />
      <path d="M50 90 C50 76 50 66 50 50" stroke="#5E9F6E" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M50 80 C40 80 34 72 36 66 C44 66 50 72 50 80 Z" fill="#7CBF8C" />
      <path d="M50 72 C60 72 66 64 64 58 C56 58 50 64 50 72 Z" fill="#8CC89B" />
      <circle cx="50" cy="29" r="9" fill="#F4907E" />
      <circle cx="60.5" cy="36.6" r="9" fill="#F4907E" />
      <circle cx="56.5" cy="49" r="9" fill="#F4907E" />
      <circle cx="43.5" cy="49" r="9" fill="#F4907E" />
      <circle cx="39.5" cy="36.6" r="9" fill="#F4907E" />
      <circle cx="50" cy="40" r="7" fill="#F7C948" />
    </>
  ),
  tree: () => (
    <>
      <ellipse cx="50" cy="93" rx="28" ry="4.5" fill="#2B2118" opacity="0.13" />
      <path d="M45 92 L46 60 L54 60 L55 92 Z" fill="#9C6B45" stroke="#9C6B45" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="35" cy="54" r="18" fill="#6FB282" />
      <circle cx="65" cy="54" r="18" fill="#6FB282" />
      <circle cx="50" cy="58" r="17" fill="#7CBF8C" />
      <circle cx="50" cy="35" r="22" fill="#94CFA2" />
      <ellipse cx="42" cy="28" rx="8" ry="5" fill="#FFFFFF" opacity="0.3" transform="rotate(-25 42 28)" />
    </>
  ),
  mushroom: () => (
    <>
      <ellipse cx="50" cy="92" rx="24" ry="4" fill="#2B2118" opacity="0.13" />
      <path d="M40 90 C40 74 42 64 44 60 L56 60 C58 64 60 74 60 90 Z" fill="#FBEBD6" stroke="#E6CDB0" strokeWidth="2" />
      <path d="M16 62 C16 34 84 34 84 62 Z" fill="#F08A6E" stroke="#F08A6E" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="36" cy="49" r="5" fill="#FFFFFF" />
      <circle cx="56" cy="43" r="6" fill="#FFFFFF" />
      <circle cx="70" cy="55" r="4" fill="#FFFFFF" />
      <circle cx="47" cy="58" r="3.5" fill="#FFFFFF" />
    </>
  ),
  house: () => (
    <>
      <ellipse cx="50" cy="93" rx="34" ry="4.5" fill="#2B2118" opacity="0.13" />
      <rect x="62" y="24" width="8" height="18" rx="2" fill="#B5582F" />
      <rect x="24" y="48" width="52" height="44" rx="6" fill="#F4D3A8" />
      <path d="M16 52 L50 20 L84 52 Z" fill="#D9784F" stroke="#D9784F" strokeWidth="6" strokeLinejoin="round" />
      <path d="M44 92 V76 A6 6 0 0 1 56 76 V92 Z" fill="#9C6B45" />
      <rect x="30" y="58" width="12" height="12" rx="3" fill="#8EC5E0" />
      <rect x="58" y="58" width="12" height="12" rx="3" fill="#8EC5E0" />
    </>
  ),
  fountain: () => (
    <>
      <ellipse cx="50" cy="94" rx="36" ry="4" fill="#2B2118" opacity="0.13" />
      <path d="M14 74 H86 C86 88 70 92 50 92 C30 92 14 88 14 74 Z" fill="#CFC6B8" />
      <ellipse cx="50" cy="74" rx="36" ry="7" fill="#8EC5E0" />
      <rect x="45" y="48" width="10" height="26" rx="3" fill="#E2DACE" />
      <path d="M34 48 H66 C66 56 58 58 50 58 C42 58 34 56 34 48 Z" fill="#CFC6B8" />
      <path d="M50 44 C50 30 40 26 32 36 M50 44 C50 30 60 26 68 36" stroke="#8EC5E0" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="30" cy="42" r="2.5" fill="#8EC5E0" />
      <circle cx="70" cy="42" r="2.5" fill="#8EC5E0" />
      <circle cx="50" cy="24" r="3" fill="#8EC5E0" />
    </>
  ),
  moon: () => (
    <>
      <circle cx="50" cy="50" r="40" fill="#FFF3C4" opacity="0.35" />
      <path d="M60 16 A34 34 0 1 0 84 72 A27 27 0 1 1 60 16 Z" fill="#F7E3A1" />
      <circle cx="42" cy="40" r="4" fill="#EBCB78" opacity="0.7" />
      <circle cx="36" cy="62" r="3" fill="#EBCB78" opacity="0.7" />
      <path d="M36 52 Q40 48 44 52" stroke="#B5701F" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <ellipse cx="34" cy="58" rx="3" ry="1.8" fill="#F29A7A" opacity="0.7" />
    </>
  ),
  stars: () => (
    <>
      <path d="M30 14l4.4 9 9.9 1.4-7.2 6.9 1.8 9.8L30 36.5l-8.9 4.6 1.8-9.8-7.2-6.9 9.9-1.4z" fill="#F7C948" stroke="#F2B632" strokeWidth={2} strokeLinejoin="round" />
      <path d="M72 40l3.3 6.7 7.4 1.1-5.4 5.2 1.3 7.3-6.6-3.5-6.6 3.5 1.3-7.3-5.4-5.2 7.4-1.1z" fill="#F7C948" stroke="#F2B632" strokeWidth={2} strokeLinejoin="round" />
      <path d="M40 64 C41 70 43 72 49 73 C43 74 41 76 40 82 C39 76 37 74 31 73 C37 72 39 70 40 64 Z" fill="#FFF3C4" />
      <circle cx="60" cy="20" r="2.5" fill="#FFF3C4" />
      <circle cx="84" cy="22" r="2" fill="#FFF3C4" />
      <circle cx="18" cy="52" r="2" fill="#FFF3C4" />
      <circle cx="70" cy="80" r="2.5" fill="#FFF3C4" />
    </>
  ),
  lantern: () => (
    <>
      <ellipse cx="50" cy="94" rx="14" ry="3" fill="#2B2118" opacity="0.12" />
      <circle cx="50" cy="50" r="34" fill="#F7C948" opacity="0.18" />
      <path d="M50 6 V20" stroke="#9C6B45" strokeWidth={2.5} strokeLinecap="round" />
      <rect x="40" y="18" width="20" height="8" rx="3" fill="#B5582F" />
      <ellipse cx="50" cy="48" rx="24" ry="24" fill="#F08A6E" />
      <path d="M50 24 C38 34 38 62 50 72 M50 24 C62 34 62 62 50 72 M50 24 V72" stroke="#D9665A" strokeWidth={2} fill="none" />
      <ellipse cx="42" cy="38" rx="5" ry="8" fill="#FFFFFF" opacity="0.3" />
      <rect x="40" y="70" width="20" height="8" rx="3" fill="#B5582F" />
      <path d="M46 78 L44 90 M50 78 V92 M54 78 L56 90" stroke="#F7C948" strokeWidth={2.5} strokeLinecap="round" />
    </>
  ),
  balloon: () => (
    <>
      <ellipse cx="50" cy="94" rx="16" ry="3.5" fill="#2B2118" opacity="0.12" />
      <path d="M36 50 C38 66 46 78 50 92 M64 44 C62 62 54 78 50 92" stroke="#9C6B45" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <ellipse cx="36" cy="32" rx="16" ry="19" fill="#F08A6E" />
      <path d="M33 51 L39 51 L36 55 Z" fill="#F08A6E" />
      <ellipse cx="30" cy="24" rx="4" ry="7" fill="#FFFFFF" opacity="0.4" transform="rotate(-20 30 24)" />
      <ellipse cx="64" cy="26" rx="15" ry="18" fill="#8EC5E0" />
      <path d="M61 44 L67 44 L64 48 Z" fill="#8EC5E0" />
      <ellipse cx="58" cy="19" rx="4" ry="6" fill="#FFFFFF" opacity="0.45" transform="rotate(-20 58 19)" />
      <rect x="46" y="88" width="8" height="6" rx="2" fill="#9C6B45" />
    </>
  ),
  pond: () => (
    <>
      <ellipse cx="50" cy="70" rx="44" ry="20" fill="#CFC6B8" />
      <ellipse cx="50" cy="68" rx="38" ry="15" fill="#8EC5E0" />
      <ellipse cx="44" cy="64" rx="18" ry="4" fill="#FFFFFF" opacity="0.35" />
      <path d="M62 70 A8 5 0 1 1 70 74 L64 71 Z" fill="#7CBF8C" />
      <circle cx="36" cy="74" r="3" fill="#F4907E" />
      <circle cx="14" cy="72" r="5" fill="#E2DACE" />
      <circle cx="86" cy="66" r="5" fill="#E2DACE" />
      <circle cx="72" cy="86" r="4.5" fill="#E2DACE" />
    </>
  ),
  fence: () => (
    <>
      <ellipse cx="50" cy="90" rx="44" ry="4" fill="#2B2118" opacity="0.12" />
      <rect x="8" y="50" width="84" height="8" rx="4" fill="#D9A877" />
      <rect x="8" y="70" width="84" height="8" rx="4" fill="#D9A877" />
      <path d="M14 90 V40 L20 32 L26 40 V90 Z" fill="#E8C49A" stroke="#E8C49A" strokeWidth={3} strokeLinejoin="round" />
      <path d="M44 90 V40 L50 32 L56 40 V90 Z" fill="#E8C49A" stroke="#E8C49A" strokeWidth={3} strokeLinejoin="round" />
      <path d="M74 90 V40 L80 32 L86 40 V90 Z" fill="#E8C49A" stroke="#E8C49A" strokeWidth={3} strokeLinejoin="round" />
    </>
  ),
  fruittree: () => (
    <>
      <ellipse cx="50" cy="93" rx="28" ry="4.5" fill="#2B2118" opacity="0.13" />
      <path d="M45 92 L46 60 L54 60 L55 92 Z" fill="#9C6B45" stroke="#9C6B45" strokeWidth={3} strokeLinejoin="round" />
      <circle cx="35" cy="54" r="18" fill="#6FB282" />
      <circle cx="65" cy="54" r="18" fill="#6FB282" />
      <circle cx="50" cy="58" r="17" fill="#7CBF8C" />
      <circle cx="50" cy="35" r="22" fill="#94CFA2" />
      <circle cx="38" cy="40" r="5" fill="#F2A765" />
      <circle cx="60" cy="30" r="5" fill="#F2A765" />
      <circle cx="66" cy="54" r="5" fill="#F2A765" />
      <circle cx="42" cy="60" r="4.5" fill="#F08A6E" />
      <circle cx="52" cy="48" r="4.5" fill="#F08A6E" />
    </>
  ),
  kite: () => (
    <>
      <path d="M50 66 C40 72 60 78 50 84 C42 89 54 92 48 96" stroke="#9C6B45" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M43 70 L50 74 L43 78 Z M57 78 L50 82 L57 86 Z" fill="#8EC5E0" />
      <path d="M50 10 L76 36 L50 66 L24 36 Z" fill="#F08A6E" stroke="#F08A6E" strokeWidth="4" strokeLinejoin="round" />
      <path d="M50 10 L76 36 L50 36 Z M24 36 L50 36 L50 66 Z" fill="#F7C948" stroke="#F7C948" strokeWidth="0.5" strokeLinejoin="round" />
      <path d="M50 12 V64 M26 36 H74" stroke="#D9665A" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="40" cy="26" rx="5" ry="3" fill="#FFFFFF" opacity="0.4" transform="rotate(-45 40 26)" />
    </>
  ),
  swing: () => (
    <>
      <ellipse cx="50" cy="93" rx="38" ry="4.5" fill="#2B2118" opacity="0.13" />
      <path d="M14 92 L26 16 M38 92 L26 16 M62 92 L74 16 M86 92 L74 16" stroke="#9C6B45" strokeWidth="5" strokeLinecap="round" />
      <rect x="18" y="12" width="64" height="8" rx="4" fill="#B5782F" />
      <path d="M38 20 V68 M62 20 V68" stroke="#D9A877" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="32" y="66" width="36" height="8" rx="4" fill="#D9784F" />
      <ellipse cx="42" cy="68" rx="5" ry="1.6" fill="#FFFFFF" opacity="0.35" />
    </>
  ),
  bench: () => (
    <>
      <ellipse cx="50" cy="90" rx="40" ry="4.5" fill="#2B2118" opacity="0.13" />
      <path d="M20 60 V88 M80 60 V88 M24 46 V60 M76 46 V60" stroke="#9C6B45" strokeWidth="5" strokeLinecap="round" />
      <rect x="12" y="32" width="76" height="9" rx="4.5" fill="#E8C49A" />
      <rect x="12" y="44" width="76" height="9" rx="4.5" fill="#D9A877" />
      <rect x="8" y="58" width="84" height="10" rx="5" fill="#D9A877" />
      <rect x="18" y="60" width="20" height="2.5" rx="1.25" fill="#FFFFFF" opacity="0.35" />
    </>
  ),
  bush: () => (
    <>
      <ellipse cx="50" cy="90" rx="38" ry="4.5" fill="#2B2118" opacity="0.13" />
      <circle cx="28" cy="70" r="18" fill="#6FB282" />
      <circle cx="72" cy="70" r="18" fill="#6FB282" />
      <circle cx="50" cy="58" r="24" fill="#7CBF8C" />
      <path d="M12 74 C12 92 88 92 88 74 Z" fill="#6FB282" />
      <ellipse cx="42" cy="44" rx="8" ry="4.5" fill="#FFFFFF" opacity="0.3" transform="rotate(-25 42 44)" />
      <circle cx="34" cy="64" r="4" fill="#E8665A" /><circle cx="58" cy="52" r="4" fill="#E8665A" /><circle cx="66" cy="74" r="4" fill="#E8665A" /><circle cx="44" cy="80" r="3.5" fill="#E8665A" /><circle cx="78" cy="62" r="3.5" fill="#E8665A" />
      <circle cx="33" cy="63" r="1.2" fill="#FFFFFF" opacity="0.7" /><circle cx="57" cy="51" r="1.2" fill="#FFFFFF" opacity="0.7" /><circle cx="65" cy="73" r="1.2" fill="#FFFFFF" opacity="0.7" />
    </>
  ),
  snowman: () => (
    <>
      <ellipse cx="50" cy="93" rx="26" ry="4.5" fill="#2B2118" opacity="0.13" />
      <circle cx="50" cy="70" r="23" fill="#FFFDF8" stroke="#D9CDBB" strokeWidth="2" />
      <circle cx="50" cy="36" r="17" fill="#FFFDF8" stroke="#D9CDBB" strokeWidth="2" />
      <path d="M34 50 Q50 58 66 50 L66 55 Q50 63 34 55 Z" fill="#F08A6E" />
      <path d="M58 56 L64 72 L56 70 Z" fill="#F08A6E" stroke="#F08A6E" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="43" cy="28" rx="5" ry="3" fill="#FFFFFF" opacity="0.8" transform="rotate(-25 43 28)" />
      <circle cx="44" cy="34" r="2.4" fill="#2B2118" /><circle cx="56" cy="34" r="2.4" fill="#2B2118" />
      <path d="M49 38 L58 41 L49 42 Z" fill="#F2A765" stroke="#F2A765" strokeWidth="1.5" strokeLinejoin="round" />
      <ellipse cx="41" cy="40" rx="3.5" ry="2" fill="#F29A7A" opacity="0.6" /><ellipse cx="59" cy="40" rx="3.5" ry="2" fill="#F29A7A" opacity="0.6" />
      <circle cx="50" cy="68" r="2.4" fill="#9C6B45" /><circle cx="50" cy="78" r="2.4" fill="#9C6B45" />
    </>
  ),
  pinwheel: () => (
    <>
      <ellipse cx="50" cy="94" rx="12" ry="3" fill="#2B2118" opacity="0.12" />
      <path d="M50 40 V93" stroke="#9C6B45" strokeWidth="4" strokeLinecap="round" />
      <path d="M50 38 L50 10 C62 10 68 22 50 38 Z" fill="#F08A6E" stroke="#F08A6E" strokeWidth="2" strokeLinejoin="round" />
      <path d="M50 38 L78 38 C78 50 66 56 50 38 Z" fill="#F7C948" stroke="#F7C948" strokeWidth="2" strokeLinejoin="round" />
      <path d="M50 38 L50 66 C38 66 32 54 50 38 Z" fill="#8EC5E0" stroke="#8EC5E0" strokeWidth="2" strokeLinejoin="round" />
      <path d="M50 38 L22 38 C22 26 34 20 50 38 Z" fill="#9ED4AC" stroke="#9ED4AC" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="50" cy="38" r="4.5" fill="#FFFDF8" stroke="#D9784F" strokeWidth="2" />
    </>
  ),
  butterfly: () => (
    <>
      <ellipse cx="33" cy="36" rx="20" ry="17" fill="#F08A9E" transform="rotate(25 33 36)" />
      <ellipse cx="67" cy="36" rx="20" ry="17" fill="#F08A9E" transform="rotate(-25 67 36)" />
      <ellipse cx="37" cy="64" rx="14" ry="13" fill="#F7B0BE" transform="rotate(-20 37 64)" />
      <ellipse cx="63" cy="64" rx="14" ry="13" fill="#F7B0BE" transform="rotate(20 63 64)" />
      <circle cx="31" cy="35" r="7" fill="#FFE9A8" />
      <circle cx="69" cy="35" r="7" fill="#FFE9A8" />
      <ellipse cx="50" cy="52" rx="5" ry="22" fill="#5A4A8A" />
      <path d="M48 32 Q44 18 36 18 M52 32 Q56 18 64 18" fill="none" stroke="#5A4A8A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  airballoon: () => (
    <>
      <path d="M50 6 C24 6 14 26 20 42 Q28 60 42 68 H58 Q72 60 80 42 C86 26 76 6 50 6 Z" fill="#E24C3B" />
      <path d="M50 6 C38 8 34 28 38 46 Q42 60 46 68 H54 Q58 60 62 46 C66 28 62 8 50 6 Z" fill="#F7C948" />
      <path d="M43 68 V80 M57 68 V80" fill="none" stroke="#9C6B45" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="40" y="79" width="20" height="14" rx="4" fill="#B5782F" />
      <ellipse cx="33" cy="22" rx="7" ry="4" fill="#FFFFFF" opacity="0.45" transform="rotate(-40 33 22)" />
    </>
  ),
  shootingstar: () => (
    <>
      <path d="M8 78 L44 46 M20 88 L54 60 M10 58 L36 36" fill="none" stroke="#FFE39A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M66 14 L73 30 L90 32 L77 43 L81 60 L66 51 L51 60 L55 43 L42 32 L59 30 Z" fill="#F7C948" stroke="#F7C948" strokeWidth="6" strokeLinejoin="round" />
      <circle cx="61" cy="36" r="2.4" fill="#2B2118" />
      <circle cx="72" cy="36" r="2.4" fill="#2B2118" />
      <path d="M63 42 Q66.500 45 70 42" fill="none" stroke="#2B2118" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  slide: () => (
    <>
      <ellipse cx="50" cy="93" rx="40" ry="4.5" fill="#2B2118" opacity="0.13" />
      <path d="M22 90 V22 M40 90 V22 M22 38 H40 M22 54 H40 M22 70 H40" fill="none" stroke="#2B78B5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 32 Q58 40 66 66 Q72 86 90 86" fill="none" stroke="#B93A2C" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 29 Q58 37 66 63 Q72 83 90 83" fill="none" stroke="#E24C3B" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="16" y="22" width="30" height="7" rx="3.5" fill="#F7C948" />
    </>
  ),
  picnic: () => (
    <>
      <path d="M16 52 H84 L96 88 H4 Z" fill="#FFFDF8" stroke="#FFFDF8" strokeWidth="4" strokeLinejoin="round" />
      <path d="M30 52 H44 L41 88 H22 Z M58 52 H71 L78 88 H60 Z M12 64 H88 L91 75 H9 Z" fill="#F08A6E" />
      <rect x="38" y="42" width="30" height="24" rx="5" fill="#B5782F" />
      <path d="M42 43 Q53 22 64 43" fill="none" stroke="#9C6B45" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M39 53 H67" fill="none" stroke="#D9A877" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="27" cy="68" r="7" fill="#E24C3B" />
      <path d="M27 61 Q28 57 32 57" fill="none" stroke="#4DAA68" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  tent: () => (
    <>
      <ellipse cx="50" cy="93" rx="42" ry="4.5" fill="#2B2118" opacity="0.13" />
      <path d="M50 16 L92 90 H8 Z" fill="#D9784F" stroke="#D9784F" strokeWidth="5" strokeLinejoin="round" />
      <path d="M50 16 L64 90 H36 Z" fill="#5A3A2A" stroke="#5A3A2A" strokeWidth="2" strokeLinejoin="round" />
      <path d="M50 16 L36 90 H22 Z" fill="#F2B04A" />
      <path d="M50 14 V2 L66 8 Z" fill="#4DAA68" stroke="#4DAA68" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  castle: () => (
    <>
      <ellipse cx="50" cy="93" rx="44" ry="4.5" fill="#2B2118" opacity="0.13" />
      <rect x="10" y="38" width="22" height="52" rx="3" fill="#A08BDB" />
      <rect x="68" y="38" width="22" height="52" rx="3" fill="#A08BDB" />
      <rect x="26" y="50" width="48" height="40" rx="3" fill="#C3B5EA" />
      <path d="M8 38 L21 14 L34 38 Z M66 38 L79 14 L92 38 Z" fill="#F08A9E" stroke="#F08A9E" strokeWidth="3" strokeLinejoin="round" />
      <path d="M26 52 V42 H35 V48 H45 V42 H55 V48 H65 V42 H74 V52 Z" fill="#C3B5EA" />
      <path d="M40 90 V74 Q40 62 50 62 Q60 62 60 74 V90 Z" fill="#5A4A8A" />
      <rect x="17" y="50" width="8" height="12" rx="4" fill="#FFE9A8" />
      <rect x="75" y="50" width="8" height="12" rx="4" fill="#FFE9A8" />
      <path d="M21 14 V3 L32 7 Z M79 14 V3 L90 7 Z" fill="#F7C948" stroke="#F7C948" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  campfire: () => (
    <>
      <ellipse cx="50" cy="93" rx="34" ry="4.5" fill="#2B2118" opacity="0.13" />
      <path d="M24 86 L76 74 M24 74 L76 86" fill="none" stroke="#7A5A3E" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M50 18 Q54 36 68 46 Q78 66 62 78 H38 Q22 66 32 48 Q36 54 40 54 Q38 34 50 18 Z" fill="#E8783E" />
      <path d="M51 42 Q56 54 62 60 Q66 72 57 78 H43 Q34 70 41 60 Q45 63 47 62 Q46 52 51 42 Z" fill="#F7C948" />
    </>
  ),
  bridge: () => (
    <>
      <path d="M4 84 Q50 34 96 84 H80 Q50 56 20 84 Z" fill="#B5782F" stroke="#B5782F" strokeWidth="4" strokeLinejoin="round" />
      <path d="M10 70 Q50 24 90 70" fill="none" stroke="#9C6B45" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 62 V78 M34 49 V66 M50 45 V62 M66 49 V66 M82 62 V78" fill="none" stroke="#9C6B45" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 92 Q32 87 40 92 T56 92 T72 92" fill="none" stroke="#7FBDE8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  mailbox: () => (
    <>
      <ellipse cx="50" cy="93" rx="18" ry="4.5" fill="#2B2118" opacity="0.13" />
      <rect x="45" y="56" width="10" height="37" rx="3" fill="#9C6B45" />
      <path d="M20 58 V38 Q20 22 36 22 H70 Q84 22 84 38 V58 Z" fill="#E24C3B" />
      <path d="M20 58 V38 Q20 22 35 22 Q50 22 50 38 V58 Z" fill="#B93A2C" />
      <path d="M29 42 H41" fill="none" stroke="#FFFDF8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M68 40 V14 H78 V20 H68" fill="none" stroke="#F7C948" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  sandbox: () => (
    <>
      <path d="M8 66 H92 L86 88 H14 Z" fill="#B5782F" stroke="#B5782F" strokeWidth="4" strokeLinejoin="round" />
      <ellipse cx="50" cy="66" rx="40" ry="10" fill="#F6DDA4" />
      <path d="M36 64 L40 42 H60 L64 64 Q50 70 36 64 Z" fill="#E9C47E" />
      <rect x="39" y="38" width="6" height="7" rx="1" fill="#E9C47E" />
      <rect x="47" y="38" width="6" height="7" rx="1" fill="#E9C47E" />
      <rect x="55" y="38" width="6" height="7" rx="1" fill="#E9C47E" />
      <path d="M72 50 H86 L83 64 H75 Z" fill="#2B78B5" stroke="#2B78B5" strokeWidth="2" strokeLinejoin="round" />
      <path d="M72 50 Q79 38 86 50" fill="none" stroke="#1F5A8A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 62 L26 44" fill="none" stroke="#E24C3B" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  train: () => (
    <>
      <ellipse cx="50" cy="93" rx="44" ry="4.5" fill="#2B2118" opacity="0.13" />
      <rect x="8" y="44" width="34" height="34" rx="5" fill="#F7C948" />
      <rect x="48" y="52" width="40" height="26" rx="6" fill="#E24C3B" />
      <rect x="48" y="30" width="20" height="30" rx="4" fill="#E24C3B" />
      <rect x="52" y="36" width="12" height="12" rx="3" fill="#BFE3F2" />
      <rect x="74" y="38" width="9" height="16" rx="2" fill="#5A3A2A" />
      <circle cx="80" cy="28" r="6" fill="#FFFFFF" />
      <circle cx="90" cy="19" r="4.5" fill="#FFFFFF" />
      <path d="M42 72 H48" fill="none" stroke="#7A5A3E" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="17" cy="46" r="6" fill="#5DBB72" />
      <circle cx="28" cy="44" r="7" fill="#F08A9E" />
      <circle cx="17" cy="82" r="8" fill="#2B2118" />
      <circle cx="17" cy="82" r="3.5" fill="#F6E7C1" />
      <circle cx="33" cy="82" r="8" fill="#2B2118" />
      <circle cx="33" cy="82" r="3.5" fill="#F6E7C1" />
      <circle cx="57" cy="82" r="8" fill="#2B2118" />
      <circle cx="57" cy="82" r="3.5" fill="#F6E7C1" />
      <circle cx="79" cy="82" r="8" fill="#2B2118" />
      <circle cx="79" cy="82" r="3.5" fill="#F6E7C1" />
    </>
  ),
};

interface DecoSpriteProps {
  kind: DecoKind;
  size?: number;
  className?: string;
}

export function DecoSprite({ kind, size = 100, className }: DecoSpriteProps) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      {DRAW[kind]()}
    </svg>
  );
}
