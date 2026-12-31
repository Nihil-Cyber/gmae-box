// 我嘅家園 · 寵物帽仔。(0,0) 係寵物頭頂正中。
import type { JSX } from 'react';

export type HatKind = 'bow' | 'party' | 'straw' | 'beanie' | 'flowers' | 'crown';

const DRAW: Record<HatKind, JSX.Element> = {
  bow: (
    <>
      <path d="M0 -2 L-19 -13 Q-23 -1 -19 9 Z M0 -2 L19 -13 Q23 -1 19 9 Z" fill="#E24C3B" stroke="#E24C3B" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="0" cy="-2" r="6" fill="#B93A2C" />
    </>
  ),
  party: (
    <>
      <path d="M-16 5 L0 -32 L16 5 Q0 11 -16 5 Z" fill="#7463AE" stroke="#7463AE" strokeWidth="3" strokeLinejoin="round" />
      <path d="M-12 -4 Q0 2 12 -4 M-7 -15 Q0 -11 7 -15" fill="none" stroke="#F7C948" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="0" cy="-33" r="6" fill="#F08A9E" />
    </>
  ),
  straw: (
    <>
      <ellipse cx="0" cy="3" rx="34" ry="8" fill="#C98A2E" />
      <ellipse cx="0" cy="1" rx="34" ry="8" fill="#F2C76B" />
      <path d="M-19 1 Q-19 -23 0 -23 Q19 -23 19 1 Q0 7 -19 1 Z" fill="#F2C76B" />
      <path d="M-18 -3 Q0 3 18 -3" fill="none" stroke="#E24C3B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  beanie: (
    <>
      <path d="M-25 3 Q-25 -25 0 -25 Q25 -25 25 3 Z" fill="#2B78B5" />
      <path d="M-12 -20 V-2 M0 -23 V-2 M12 -20 V-2" fill="none" stroke="#4C9BD6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="-28" y="-3" width="56" height="11" rx="5.5" fill="#FFFDF8" />
      <circle cx="0" cy="-28" r="8" fill="#FFFDF8" />
    </>
  ),
  flowers: (
    <>
      <path d="M-28 5 Q0 -13 28 5" fill="none" stroke="#4DAA68" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="-26" cy="1" r="3.8" fill="#F08A9E" />
      <circle cx="-18" cy="1" r="3.8" fill="#F08A9E" />
      <circle cx="-22" cy="-3" r="3.8" fill="#F08A9E" />
      <circle cx="-22" cy="5" r="3.8" fill="#F08A9E" />
      <circle cx="-22" cy="1" r="2.8" fill="#F7C948" />
      <circle cx="-12" cy="-5" r="3.8" fill="#FFFDF8" />
      <circle cx="-4" cy="-5" r="3.8" fill="#FFFDF8" />
      <circle cx="-8" cy="-9" r="3.8" fill="#FFFDF8" />
      <circle cx="-8" cy="-1" r="3.8" fill="#FFFDF8" />
      <circle cx="-8" cy="-5" r="2.8" fill="#F7C948" />
      <circle cx="4" cy="-5" r="3.8" fill="#F7C948" />
      <circle cx="12" cy="-5" r="3.8" fill="#F7C948" />
      <circle cx="8" cy="-9" r="3.8" fill="#F7C948" />
      <circle cx="8" cy="-1" r="3.8" fill="#F7C948" />
      <circle cx="8" cy="-5" r="2.8" fill="#D9784F" />
      <circle cx="18" cy="1" r="3.8" fill="#F08A9E" />
      <circle cx="26" cy="1" r="3.8" fill="#F08A9E" />
      <circle cx="22" cy="-3" r="3.8" fill="#F08A9E" />
      <circle cx="22" cy="5" r="3.8" fill="#F08A9E" />
      <circle cx="22" cy="1" r="2.8" fill="#F7C948" />
    </>
  ),
  crown: (
    <>
      <path d="M-22 5 L-26 -20 L-12 -8 L0 -27 L12 -8 L26 -20 L22 5 Q0 11 -22 5 Z" fill="#F7C948" stroke="#F7C948" strokeWidth="4" strokeLinejoin="round" />
      <path d="M-21 4 Q0 10 21 4" fill="none" stroke="#D69B1C" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="0" cy="-5" r="4.5" fill="#E24C3B" />
      <circle cx="-13" cy="-3" r="3" fill="#2B78B5" />
      <circle cx="13" cy="-3" r="3" fill="#2B78B5" />
    </>
  ),
};

export function HatGlyph({ kind }: { kind: HatKind }) {
  return DRAW[kind];
}

export function HatSprite({ kind, size = 78 }: { kind: HatKind; size?: number }) {
  return (
    <svg viewBox="-40 -46 80 66" width={size} height={size} aria-hidden="true">
      {DRAW[kind]}
    </svg>
  );
}
