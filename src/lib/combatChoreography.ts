import type { PieceType } from './types'
import type { CombatMotion } from './skins'

export type WeaponKind = 'sword' | 'spear' | 'lance' | 'staff' | 'tower' | 'crown'

/** How the weapon moves — not every fight is a sword slash. */
export type AttackStyle =
  | 'slash' // arc cut (queen / sword)
  | 'thrust' // straight poke (pawn spear)
  | 'charge' // leaping jab (knight lance)
  | 'smash' // overhead diagonal (bishop staff)
  | 'ram' // battering push (rook)
  | 'overhead' // heavy regal drop (king)

export const WEAPON_FOR: Record<PieceType, WeaponKind> = {
  p: 'spear',
  n: 'lance',
  b: 'staff',
  r: 'tower',
  q: 'sword',
  k: 'crown',
}

export const STYLE_FOR: Record<WeaponKind, AttackStyle> = {
  spear: 'thrust',
  lance: 'charge',
  staff: 'smash',
  tower: 'ram',
  sword: 'slash',
  crown: 'overhead',
}

export const WEAPON_LABEL: Record<WeaponKind, string> = {
  sword: '장검',
  spear: '창',
  lance: '기병창',
  staff: '성직봉',
  tower: '성벽 돌진',
  crown: '왕검',
}

export const STYLE_LABEL: Record<AttackStyle, string> = {
  slash: '베기',
  thrust: '찌르기',
  charge: '돌진',
  smash: '내려찍기',
  ram: '들이받기',
  overhead: '내려치기',
}

export type PairFlavor = {
  approachLabel: string
  hitLabel: string
  finishLabel: string
  clang: string
  style?: AttackStyle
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
 * Capture-pair catalog — each entry aims for a readable fight silhouette,
 * not the same left-to-right sword swing.
 * Key = `${attacker}>${defender}`
 */
export const PAIR_DUELS: Record<string, PairFlavor> = {
  // —— Pawn: messy spear thrust ——
  'p>p': {
    approachLabel: '창끝 맞대기',
    hitLabel: '밀어붙이기',
    finishLabel: '흙먼지 종결',
    clang: 'THUD!',
    style: 'thrust',
    motion: motion(
      {
        x: [-24, -8, 28, 40, 36],
        y: [4, 2, 0, 6, 2],
        rotate: [0, -2, 4, -2, 0],
        scale: [1, 1.02, 1.1, 1.06, 1],
      },
      {
        x: [16, 6, -14, -4, 12],
        y: [0, 2, 10, 24, 48],
        rotate: [0, 6, -10, 28, 55],
        scale: [1, 1.04, 0.94, 0.82, 0.68],
        opacity: [1, 1, 1, 0.7, 0],
      },
      2000,
    ),
  },
  'p>n': {
    approachLabel: '낮은 창끝',
    hitLabel: '발목 찌르기',
    finishLabel: '말이 주저앉음',
    clang: 'STAB!',
    style: 'thrust',
    motion: motion(
      {
        x: [-30, -12, 22, 38, 34],
        y: [8, 10, 4, 12, 6],
        rotate: [0, 4, -2, 6, 0],
        scale: [1, 1.04, 1.1, 1.05, 1],
      },
      {
        x: [20, 4, -10, 6, 14],
        y: [0, -8, 14, 30, 50],
        rotate: [0, -12, 25, 50, 85],
        scale: [1, 1.08, 0.9, 0.72, 0.55],
        opacity: [1, 1, 0.85, 0.5, 0],
      },
      2100,
    ),
  },
  'p>b': {
    approachLabel: '성직자 앞 돌진',
    hitLabel: '창 한 방',
    finishLabel: '쓰러짐',
    clang: 'THUD!',
    style: 'thrust',
  },

  // —— Knight: leap + curb stomp ——
  'n>p': {
    approachLabel: '옆구리 도약',
    hitLabel: '말발굽 내려찍기',
    finishLabel: '짓밟힘',
    clang: 'CRUNCH!',
    style: 'charge',
    motion: motion(
      {
        x: [-52, -18, 18, 48, 40, 38],
        y: [0, -32, -6, 10, -4, 0],
        rotate: [0, -18, 10, -24, 8, 0],
        scale: [1, 1.12, 1.18, 1.22, 1.08, 1],
      },
      {
        x: [12, 0, -16, 8, 10],
        y: [0, 4, 14, 30, 54],
        rotate: [0, 10, -8, 42, 88],
        scale: [1, 1.1, 0.88, 0.68, 0.48],
        opacity: [1, 1, 0.9, 0.55, 0],
      },
      2400,
    ),
  },
  'n>b': {
    approachLabel: '기병 점프',
    hitLabel: '공중 내려찍기',
    finishLabel: '착지 종결',
    clang: 'CLANG!',
    style: 'charge',
    motion: motion(
      {
        x: [-44, -8, 16, 48, 40],
        y: [0, -36, -12, 8, 0],
        rotate: [0, -10, 14, -18, 0],
        scale: [1, 1.14, 1.2, 1.12, 1],
      },
      {
        x: [14, 0, -14, 8, 12],
        y: [0, -6, 12, 28, 50],
        rotate: [0, -14, 20, 44, 76],
        scale: [1, 1.05, 0.88, 0.72, 0.52],
        opacity: [1, 1, 0.85, 0.5, 0],
      },
      2400,
    ),
  },
  'n>n': {
    approachLabel: '말 끼리 충돌',
    hitLabel: '공중전',
    finishLabel: '한쪽만 착지',
    clang: 'CLANG!',
    style: 'charge',
    motion: motion(
      {
        x: [-40, -5, 28, 46, 42],
        y: [0, -30, -20, 4, 0],
        rotate: [0, -15, 20, -10, 0],
        scale: [1, 1.15, 1.2, 1.1, 1],
      },
      {
        x: [40, 8, -20, -6, 12],
        y: [0, -28, -8, 22, 48],
        rotate: [0, 18, -22, 40, 70],
        scale: [1, 1.15, 1.05, 0.8, 0.55],
        opacity: [1, 1, 0.9, 0.55, 0],
      },
      2500,
    ),
  },
  'n>r': {
    approachLabel: '성벽 위로 도약',
    hitLabel: '위에서 찌르기',
    finishLabel: '탑이 흔들림',
    clang: 'CRACK!',
    style: 'charge',
  },

  // —— Bishop: diagonal staff smash ——
  'b>p': {
    approachLabel: '대각 접근',
    hitLabel: '성직봉 내려찍기',
    finishLabel: '성스러운 종결',
    clang: 'SHING!',
    style: 'smash',
    motion: motion(
      {
        x: [-36, -10, 8, 42, 38],
        y: [-10, -28, -4, 12, 0],
        rotate: [-18, -42, 8, 16, 0],
        scale: [1, 1.06, 1.14, 1.1, 1],
      },
      {
        x: [10, -4, -18, 4, 8],
        y: [0, 2, 16, 32, 52],
        rotate: [0, -12, 22, 48, 74],
        scale: [1, 1, 0.92, 0.78, 0.6],
        opacity: [1, 1, 0.85, 0.5, 0],
      },
      2200,
    ),
  },
  'b>n': {
    approachLabel: '빗겨 들기',
    hitLabel: '말다리 걸기',
    finishLabel: '쓰러뜨림',
    clang: 'WHACK!',
    style: 'smash',
    motion: motion(
      {
        x: [-34, -14, 10, 40, 36],
        y: [0, -18, 8, -4, 0],
        rotate: [0, -32, 30, -10, 0],
        scale: [1, 1.06, 1.14, 1.08, 1],
      },
      {
        x: [18, 6, -10, -20, 10],
        y: [0, -12, 10, 24, 48],
        rotate: [0, 18, -22, 55, 95],
        scale: [1, 1.1, 0.92, 0.78, 0.58],
        opacity: [1, 1, 0.9, 0.55, 0],
      },
      2300,
    ),
  },
  'b>b': {
    approachLabel: '성직 결투',
    hitLabel: '십자봉 맞부딪힘',
    finishLabel: '한쪽만 남음',
    clang: 'SHING!',
    style: 'smash',
    motion: motion(
      {
        x: [-38, -12, 14, 36, 40, 36],
        y: [-6, -22, 4, -8, 6, 0],
        rotate: [-10, -38, 28, -20, 12, 0],
        scale: [1, 1.08, 1.14, 1.12, 1.06, 1],
      },
      {
        x: [38, 12, -12, -24, -4, 10],
        y: [-6, -20, 6, 14, 28, 50],
        rotate: [10, 36, -24, 20, 42, 70],
        scale: [1, 1.08, 1.04, 0.88, 0.7, 0.5],
        opacity: [1, 1, 1, 0.75, 0.4, 0],
      },
      2500,
    ),
  },
  'b>r': {
    approachLabel: '대각으로 성벽',
    hitLabel: '모서리 내려찍기',
    finishLabel: '균열',
    clang: 'CRACK!',
    style: 'smash',
  },

  // —— Rook: battering ram ——
  'r>p': {
    approachLabel: '성벽 돌격',
    hitLabel: '정면 충돌',
    finishLabel: '분쇄',
    clang: 'CRASH!',
    style: 'ram',
    motion: motion(
      {
        x: [-58, -28, 4, 48, 46],
        y: [0, 0, 0, 2, 0],
        rotate: [0, 0, 0, 1, 0],
        scale: [1, 1.06, 1.12, 1.22, 1.08],
      },
      {
        x: [8, 0, -24, -6, 16],
        y: [0, 0, 8, 26, 48],
        rotate: [0, 0, 10, 22, 38],
        scale: [1, 1.05, 0.82, 0.68, 0.5],
        opacity: [1, 1, 0.9, 0.45, 0],
      },
      2000,
    ),
  },
  'r>n': {
    approachLabel: '직선 돌진',
    hitLabel: '들이받기',
    finishLabel: '튕겨나감',
    clang: 'BOOM!',
    style: 'ram',
    motion: motion(
      {
        x: [-60, -20, 22, 52, 50],
        y: [0, 0, -2, 0, 0],
        rotate: [0, -1, 2, 0, 0],
        scale: [1, 1.1, 1.18, 1.14, 1],
      },
      {
        x: [22, 0, -28, -8, 22],
        y: [0, -8, 6, 24, 52],
        rotate: [0, -10, 28, 48, 78],
        scale: [1, 1.05, 0.88, 0.68, 0.48],
        opacity: [1, 1, 0.85, 0.48, 0],
      },
      2100,
    ),
  },
  'r>r': {
    approachLabel: '성벽 대치',
    hitLabel: '정면 격돌',
    finishLabel: '한쪽 붕괴',
    clang: 'CRASH!',
    style: 'ram',
    motion: motion(
      {
        x: [-46, -10, 18, 42, 40],
        y: [0, 0, 0, 0, 0],
        rotate: [0, 0, 0, 0, 0],
        scale: [1, 1.12, 1.24, 1.16, 1.06],
      },
      {
        x: [46, 10, -18, -6, 8],
        y: [0, 0, 6, 22, 46],
        rotate: [0, 0, 8, 14, 30],
        scale: [1, 1.12, 1.05, 0.82, 0.62],
        opacity: [1, 1, 0.9, 0.5, 0],
      },
      2500,
    ),
  },
  'r>b': {
    approachLabel: '직선으로 성직',
    hitLabel: '벽으로 밀기',
    finishLabel: '깔아뭉개기',
    clang: 'BOOM!',
    style: 'ram',
  },
  'r>q': {
    approachLabel: '여왕을 향한 돌격',
    hitLabel: '성벽 충돌',
    finishLabel: '왕실도 밀림',
    clang: 'CRASH!',
    style: 'ram',
  },

  // —— Queen: multi-slash ——
  'q>p': {
    approachLabel: '여왕 보폭',
    hitLabel: '한 방 베기',
    finishLabel: '즉결',
    clang: 'SLASH!',
    style: 'slash',
    motion: motion(
      {
        x: [-28, 10, 50, 42],
        y: [0, -14, 4, 0],
        rotate: [0, -28, 32, 0],
        scale: [1, 1.12, 1.18, 1],
      },
      {
        x: [10, -8, -22, 4],
        y: [0, 4, 20, 46],
        rotate: [0, 14, 38, 68],
        scale: [1, 0.92, 0.72, 0.48],
        opacity: [1, 1, 0.55, 0],
      },
      1700,
    ),
  },
  'q>r': {
    approachLabel: '여왕 등장',
    hitLabel: '연속 베기',
    finishLabel: '성벽 절단',
    clang: 'CLANG!',
    style: 'slash',
    motion: motion(
      {
        x: [-40, -8, 20, 36, 52, 46],
        y: [0, -16, 6, -12, 4, 0],
        rotate: [0, -24, 28, -30, 16, 0],
        scale: [1, 1.1, 1.14, 1.2, 1.12, 1],
      },
      {
        x: [24, 4, -14, -22, 8],
        y: [0, 2, 12, 28, 50],
        rotate: [0, 10, -12, 34, 64],
        scale: [1, 1.05, 0.88, 0.72, 0.5],
        opacity: [1, 1, 0.85, 0.48, 0],
      },
      2500,
    ),
  },
  'q>q': {
    approachLabel: '쌍여왕',
    hitLabel: '맞베기',
    finishLabel: '한쪽만 남음',
    clang: 'CLANG!',
    style: 'slash',
    motion: motion(
      {
        x: [-46, -14, 16, 34, 50, 42],
        y: [0, -12, 8, -14, 6, 0],
        rotate: [0, -28, 32, -26, 18, 0],
        scale: [1, 1.12, 1.16, 1.2, 1.1, 1],
      },
      {
        x: [46, 14, -16, -30, -6, 10],
        y: [0, -12, 8, 16, 30, 52],
        rotate: [0, 28, -30, 22, 44, 74],
        scale: [1, 1.12, 1.05, 0.88, 0.68, 0.48],
        opacity: [1, 1, 1, 0.75, 0.4, 0],
      },
      2700,
    ),
  },
  'q>n': {
    approachLabel: '기병 제압',
    hitLabel: '횡베기',
    finishLabel: '말 절단',
    clang: 'SLASH!',
    style: 'slash',
  },
  'q>b': {
    approachLabel: '성직 제압',
    hitLabel: '대각 베기',
    finishLabel: '즉결',
    clang: 'SHING!',
    style: 'slash',
  },
  'q>k': {
    approachLabel: '왕을 향한 여왕',
    hitLabel: '왕실 결투',
    finishLabel: '왕좌 전복',
    clang: 'CLANG!',
    style: 'slash',
  },

  // —— King: heavy overhead ——
  'k>p': {
    approachLabel: '왕가의 보폭',
    hitLabel: '왕검 내려치기',
    finishLabel: '왕좌의 일격',
    clang: 'CLANG!',
    style: 'overhead',
    motion: motion(
      {
        x: [-28, -6, 8, 34, 32],
        y: [0, -18, -22, 8, 0],
        rotate: [0, -12, -6, 18, 0],
        scale: [1, 1.06, 1.1, 1.16, 1.04],
      },
      {
        x: [14, 0, -12, 4, 8],
        y: [0, 2, 14, 30, 48],
        rotate: [0, 6, -8, 38, 62],
        scale: [1, 1, 0.92, 0.78, 0.62],
        opacity: [1, 1, 0.85, 0.5, 0],
      },
      2300,
    ),
  },
  'k>n': {
    approachLabel: '왕의 일격',
    hitLabel: '왕검',
    finishLabel: '기병 제압',
    clang: 'CLANG!',
    style: 'overhead',
  },
  'k>q': {
    approachLabel: '왕과 여왕',
    hitLabel: '왕검 대 장검',
    finishLabel: '왕좌의 무게',
    clang: 'CLANG!',
    style: 'overhead',
    motion: motion(
      {
        x: [-34, -8, 6, 30, 42, 38],
        y: [0, -20, -24, 6, 2, 0],
        rotate: [0, -14, -8, 20, 8, 0],
        scale: [1, 1.08, 1.12, 1.18, 1.1, 1],
      },
      {
        x: [34, 8, -10, -22, 4, 10],
        y: [0, -10, 8, 18, 32, 50],
        rotate: [0, 16, -18, 28, 48, 72],
        scale: [1, 1.08, 1, 0.85, 0.68, 0.5],
        opacity: [1, 1, 1, 0.7, 0.4, 0],
      },
      2600,
    ),
  },
}

/** Attacker-only fallback when pair not catalogued */
export function attackFlavor(type: PieceType): PairFlavor {
  switch (type) {
    case 'n':
      return {
        approachLabel: '도약',
        hitLabel: '말발굽 일격',
        finishLabel: '착지 종결',
        clang: 'CRUNCH!',
        style: 'charge',
      }
    case 'r':
      return {
        approachLabel: '돌격',
        hitLabel: '성벽 충돌',
        finishLabel: '분쇄',
        clang: 'CRASH!',
        style: 'ram',
      }
    case 'b':
      return {
        approachLabel: '대각 접근',
        hitLabel: '성직봉 내려찍기',
        finishLabel: '성스러운 종결',
        clang: 'SHING!',
        style: 'smash',
      }
    case 'q':
      return {
        approachLabel: '여왕 등장',
        hitLabel: '연속 베기',
        finishLabel: '즉결',
        clang: 'SLASH!',
        style: 'slash',
      }
    case 'k':
      return {
        approachLabel: '왕가의 보폭',
        hitLabel: '왕검 내려치기',
        finishLabel: '왕좌의 종결',
        clang: 'CLANG!',
        style: 'overhead',
      }
    default:
      return {
        approachLabel: '창끝 겨눔',
        hitLabel: '찌르기',
        finishLabel: '쓰러뜨림',
        clang: 'THUD!',
        style: 'thrust',
      }
  }
}

export function pairKey(attacker: PieceType, defender: PieceType) {
  return `${attacker}>${defender}`
}

export function resolvePairDuel(attacker: PieceType, defender: PieceType): PairFlavor {
  return PAIR_DUELS[pairKey(attacker, defender)] ?? attackFlavor(attacker)
}

export function resolveAttackStyle(attacker: PieceType, defender: PieceType): AttackStyle {
  const flavor = resolvePairDuel(attacker, defender)
  if (flavor.style) return flavor.style
  return STYLE_FOR[WEAPON_FOR[attacker]]
}

/** Merge skin base combat with pair motion override */
/** Hotter copy for 19+ skins — same silhouettes, spicier labels. */
export function heatUpFlavor(flavor: PairFlavor): PairFlavor {
  return {
    ...flavor,
    approachLabel: flavor.approachLabel.replace(/접근|겨눔|등장|도약/, (m) =>
      m === '도약' ? '덮치기' : m === '등장' ? '밀착 등장' : '바짝 붙기',
    ),
    hitLabel: `${flavor.hitLabel} · 밀착`,
    finishLabel: flavor.finishLabel.includes('종결')
      ? flavor.finishLabel.replace('종결', '여운')
      : `${flavor.finishLabel} · 여운`,
  }
}

export function resolveCombatMotion(
  base: CombatMotion,
  attacker: PieceType,
  defender: PieceType,
  opts?: { mature?: boolean },
): CombatMotion & { flavor: PairFlavor; style: AttackStyle } {
  let flavor = resolvePairDuel(attacker, defender)
  if (opts?.mature) flavor = heatUpFlavor(flavor)
  const style = flavor.style ?? STYLE_FOR[WEAPON_FOR[attacker]]
  const durationBoost = opts?.mature ? 1.08 : 1
  if (!flavor.motion) {
    return {
      ...base,
      duration: Math.round(base.duration * durationBoost),
      flavor,
      style,
    }
  }
  return {
    ...base,
    duration: Math.round((flavor.motion.duration ?? base.duration) * durationBoost),
    attacker: flavor.motion.attacker,
    defender: flavor.motion.defender,
    flavor,
    style,
  }
}
