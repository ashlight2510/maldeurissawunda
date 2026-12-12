import type { PieceType } from './types'
import type { CombatMotion } from './skins'

export type WeaponKind = 'sword' | 'spear' | 'lance' | 'staff' | 'tower' | 'crown'

export const WEAPON_FOR: Record<PieceType, WeaponKind> = {
  p: 'spear',
  n: 'lance',
  b: 'staff',
  r: 'tower',
  q: 'sword',
  k: 'crown',
}

export const WEAPON_LABEL: Record<WeaponKind, string> = {
  sword: '장검',
  spear: '창',
  lance: '기병창',
  staff: '성직봉',
  tower: '성벽 돌진',
  crown: '왕검',
}

export type PairFlavor = {
  approachLabel: string
  hitLabel: string
  finishLabel: string
  clang: string
  /** Optional motion override (Arena Theater pair catalog) */
  motion?: Pick<CombatMotion, 'attacker' | 'defender'> & { duration?: number }
}

function motion(
  attacker: CombatMotion['attacker'],
  defender: CombatMotion['defender'],
  duration?: number,
): PairFlavor['motion'] {
  return { attacker, defender, duration }
}

/**
 * Top capture pairs first — Slice A catalog.
 * Key = `${attacker}>${defender}`
 */
export const PAIR_DUELS: Record<string, PairFlavor> = {
  // 1. Pawn vs pawn — messy spear shove
  'p>p': {
    approachLabel: '창끝 맞대기',
    hitLabel: '밀어붙이기',
    finishLabel: '흙먼지 종결',
    clang: 'THUD!',
    motion: motion(
      {
        x: [-28, -4, 22, 36, 34],
        y: [0, -2, 4, 10, 2],
        rotate: [0, -6, 10, -4, 0],
        scale: [1, 1.02, 1.08, 1.05, 1],
      },
      {
        x: [16, 4, -10, -6, 14],
        y: [0, 2, 8, 22, 48],
        rotate: [0, 8, -12, 24, 55],
        scale: [1, 1.05, 0.95, 0.85, 0.7],
        opacity: [1, 1, 1, 0.75, 0],
      },
      2000,
    ),
  },
  // 2. Knight vs pawn — curb stomp energy
  'n>p': {
    approachLabel: '옆구리 돌진',
    hitLabel: '말발굽 내려찍기',
    finishLabel: '짓밟힘',
    clang: 'CRUNCH!',
    motion: motion(
      {
        x: [-48, -10, 30, 52, 44, 42],
        y: [0, -18, 6, -8, 4, 0],
        rotate: [0, -12, 8, -20, 6, 0],
        scale: [1, 1.08, 1.15, 1.2, 1.05, 1],
      },
      {
        x: [12, 0, -14, 6, 10],
        y: [0, 4, 12, 28, 52],
        rotate: [0, 10, -8, 40, 80],
        scale: [1, 1.1, 0.9, 0.7, 0.5],
        opacity: [1, 1, 0.9, 0.6, 0],
      },
      2300,
    ),
  },
  // 3. Bishop vs pawn — diagonal chop
  'b>p': {
    approachLabel: '대각 접근',
    hitLabel: '내려찍기',
    finishLabel: '성스러운 종결',
    clang: 'SHING!',
    motion: motion(
      {
        x: [-36, -8, 18, 40, 38],
        y: [-8, -16, 2, 8, 0],
        rotate: [-12, -28, 16, -6, 0],
        scale: [1, 1.05, 1.12, 1.08, 1],
      },
      {
        x: [10, -4, -16, 4, 8],
        y: [0, 2, 14, 30, 50],
        rotate: [0, -10, 20, 45, 70],
        scale: [1, 1, 0.95, 0.8, 0.65],
        opacity: [1, 1, 0.85, 0.55, 0],
      },
      2100,
    ),
  },
  // 4. Rook vs pawn — wall smash
  'r>p': {
    approachLabel: '성벽 돌격',
    hitLabel: '정면 충돌',
    finishLabel: '분쇄',
    clang: 'CRASH!',
    motion: motion(
      {
        x: [-50, -20, 10, 46, 44],
        y: [0, 0, 0, 2, 0],
        rotate: [0, 0, 0, 2, 0],
        scale: [1, 1.05, 1.1, 1.18, 1.05],
      },
      {
        x: [8, 0, -20, -8, 16],
        y: [0, 0, 6, 24, 46],
        rotate: [0, 0, 8, 18, 35],
        scale: [1, 1.05, 0.85, 0.7, 0.55],
        opacity: [1, 1, 0.9, 0.5, 0],
      },
      2000,
    ),
  },
  // 5. Queen vs pawn — instant dismiss
  'q>p': {
    approachLabel: '여왕 보폭',
    hitLabel: '한 방 베기',
    finishLabel: '즉결',
    clang: 'SLASH!',
    motion: motion(
      {
        x: [-30, 8, 48, 42],
        y: [0, -10, 2, 0],
        rotate: [0, -18, 22, 0],
        scale: [1, 1.1, 1.15, 1],
      },
      {
        x: [10, -6, -20, 4],
        y: [0, 4, 18, 44],
        rotate: [0, 12, 35, 65],
        scale: [1, 0.95, 0.75, 0.5],
        opacity: [1, 1, 0.6, 0],
      },
      1800,
    ),
  },
  // 6. Knight vs bishop — leap over staff
  'n>b': {
    approachLabel: '기병 점프',
    hitLabel: '공중 내려찍기',
    finishLabel: '착지 종결',
    clang: 'CLANG!',
    motion: motion(
      {
        x: [-40, -5, 20, 46, 40],
        y: [0, -28, -8, 6, 0],
        rotate: [0, -8, 12, -16, 0],
        scale: [1, 1.12, 1.18, 1.1, 1],
      },
      {
        x: [14, 0, -12, 8, 12],
        y: [0, -4, 10, 26, 48],
        rotate: [0, -14, 18, 40, 72],
        scale: [1, 1.05, 0.9, 0.75, 0.55],
        opacity: [1, 1, 0.85, 0.55, 0],
      },
      2400,
    ),
  },
  // 7. Bishop vs knight — staff trip
  'b>n': {
    approachLabel: '빗겨 들기',
    hitLabel: '말다리 걸기',
    finishLabel: '쓰러뜨림',
    clang: 'WHACK!',
    motion: motion(
      {
        x: [-34, -12, 16, 38, 36],
        y: [0, -6, 4, -2, 0],
        rotate: [0, -20, 25, -8, 0],
        scale: [1, 1.05, 1.12, 1.08, 1],
      },
      {
        x: [18, 6, -8, -18, 10],
        y: [0, -10, 8, 20, 46],
        rotate: [0, 15, -20, 50, 90],
        scale: [1, 1.1, 0.95, 0.8, 0.6],
        opacity: [1, 1, 0.9, 0.6, 0],
      },
      2200,
    ),
  },
  // 8. Rook vs knight — charge through
  'r>n': {
    approachLabel: '직선 돌진',
    hitLabel: '들이받기',
    finishLabel: '튕겨나감',
    clang: 'BOOM!',
    motion: motion(
      {
        x: [-55, -15, 25, 50, 48],
        y: [0, 0, -2, 0, 0],
        rotate: [0, -2, 2, 0, 0],
        scale: [1, 1.08, 1.15, 1.12, 1],
      },
      {
        x: [20, 0, -24, -10, 20],
        y: [0, -6, 4, 22, 50],
        rotate: [0, -8, 25, 45, 75],
        scale: [1, 1.05, 0.9, 0.7, 0.5],
        opacity: [1, 1, 0.85, 0.5, 0],
      },
      2100,
    ),
  },
  // 9. Rook vs rook — tower clash
  'r>r': {
    approachLabel: '성벽 대치',
    hitLabel: '정면 격돌',
    finishLabel: '한쪽 붕괴',
    clang: 'CRASH!',
    motion: motion(
      {
        x: [-42, -8, 20, 40, 38],
        y: [0, 0, 0, 0, 0],
        rotate: [0, 0, 0, 0, 0],
        scale: [1, 1.1, 1.2, 1.15, 1.05],
      },
      {
        x: [42, 8, -16, -8, 6],
        y: [0, 0, 4, 20, 44],
        rotate: [0, 0, 6, 12, 28],
        scale: [1, 1.1, 1.05, 0.85, 0.65],
        opacity: [1, 1, 0.9, 0.55, 0],
      },
      2500,
    ),
  },
  // 10. Queen vs rook — royal execution
  'q>r': {
    approachLabel: '여왕 등장',
    hitLabel: '연속 베기',
    finishLabel: '성벽 절단',
    clang: 'CLANG!',
    motion: motion(
      {
        x: [-38, -5, 24, 44, 50, 46],
        y: [0, -12, 4, -6, 2, 0],
        rotate: [0, -16, 18, -22, 10, 0],
        scale: [1, 1.08, 1.12, 1.16, 1.1, 1],
      },
      {
        x: [24, 4, -12, -20, 8],
        y: [0, 2, 10, 26, 48],
        rotate: [0, 8, -10, 30, 60],
        scale: [1, 1.05, 0.9, 0.75, 0.55],
        opacity: [1, 1, 0.85, 0.5, 0],
      },
      2400,
    ),
  },
  // 11. Queen vs queen — duel of queens
  'q>q': {
    approachLabel: '쌍여왕',
    hitLabel: '맞베기',
    finishLabel: '한쪽만 남음',
    clang: 'CLANG!',
    motion: motion(
      {
        x: [-44, -12, 18, 36, 48, 42],
        y: [0, -8, 6, -10, 4, 0],
        rotate: [0, -20, 24, -18, 12, 0],
        scale: [1, 1.1, 1.15, 1.18, 1.1, 1],
      },
      {
        x: [44, 12, -14, -28, -8, 10],
        y: [0, -8, 6, 14, 28, 50],
        rotate: [0, 20, -24, 18, 40, 70],
        scale: [1, 1.1, 1.05, 0.9, 0.7, 0.5],
        opacity: [1, 1, 1, 0.8, 0.45, 0],
      },
      2600,
    ),
  },
  // 12. King vs pawn — reluctant royal smash
  'k>p': {
    approachLabel: '왕가의 보폭',
    hitLabel: '왕검',
    finishLabel: '왕좌의 일격',
    clang: 'CLANG!',
    motion: motion(
      {
        x: [-32, -6, 20, 36, 34],
        y: [0, -4, 2, 0, 0],
        rotate: [0, -8, 14, -4, 0],
        scale: [1, 1.05, 1.12, 1.08, 1],
      },
      {
        x: [14, 0, -10, 4, 8],
        y: [0, 2, 12, 28, 46],
        rotate: [0, 6, -8, 35, 60],
        scale: [1, 1, 0.95, 0.8, 0.65],
        opacity: [1, 1, 0.85, 0.55, 0],
      },
      2200,
    ),
  },
}

/** Attacker-only fallback when pair not catalogued */
export function attackFlavor(type: PieceType): PairFlavor {
  switch (type) {
    case 'n':
      return {
        approachLabel: '돌진',
        hitLabel: '옆차기 일격',
        finishLabel: '말발굽 종결',
        clang: 'CLANG!',
      }
    case 'r':
      return {
        approachLabel: '돌격',
        hitLabel: '성벽 충돌',
        finishLabel: '분쇄',
        clang: 'CRASH!',
      }
    case 'b':
      return {
        approachLabel: '접근',
        hitLabel: '대각 내려찍기',
        finishLabel: '성스러운 종결',
        clang: 'SHING!',
      }
    case 'q':
      return {
        approachLabel: '여왕 등장',
        hitLabel: '연속 베기',
        finishLabel: '즉결',
        clang: 'SLASH!',
      }
    case 'k':
      return {
        approachLabel: '왕가의 보폭',
        hitLabel: '왕검',
        finishLabel: '왕좌의 종결',
        clang: 'CLANG!',
      }
    default:
      return {
        approachLabel: '접근',
        hitLabel: '창격',
        finishLabel: '쓰러뜨림',
        clang: 'THUD!',
      }
  }
}

export function pairKey(attacker: PieceType, defender: PieceType) {
  return `${attacker}>${defender}`
}

export function resolvePairDuel(attacker: PieceType, defender: PieceType): PairFlavor {
  return PAIR_DUELS[pairKey(attacker, defender)] ?? attackFlavor(attacker)
}

/** Merge skin base combat with pair motion override */
export function resolveCombatMotion(
  base: CombatMotion,
  attacker: PieceType,
  defender: PieceType,
): CombatMotion & { flavor: PairFlavor } {
  const flavor = resolvePairDuel(attacker, defender)
  if (!flavor.motion) {
    return { ...base, flavor }
  }
  return {
    ...base,
    duration: flavor.motion.duration ?? base.duration,
    attacker: flavor.motion.attacker,
    defender: flavor.motion.defender,
    flavor,
  }
}
