import type { PieceType } from './types'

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

/** Extra motion flavor keyed by attacker type for clash skins */
export function attackFlavor(type: PieceType) {
  switch (type) {
    case 'n':
      return {
        approachLabel: '돌진',
        hitLabel: '옆차기 일격',
        finishLabel: '말발굽 종결',
      }
    case 'r':
      return {
        approachLabel: '돌격',
        hitLabel: '성벽 충돌',
        finishLabel: '분쇄',
      }
    case 'b':
      return {
        approachLabel: '접근',
        hitLabel: '대각 내려찍기',
        finishLabel: '성스러운 종결',
      }
    case 'q':
      return {
        approachLabel: '여왕 등장',
        hitLabel: '연속 베기',
        finishLabel: '즉결',
      }
    case 'k':
      return {
        approachLabel: '왕가의 보폭',
        hitLabel: '왕검',
        finishLabel: '왕좌의 종결',
      }
    default:
      return {
        approachLabel: '접근',
        hitLabel: '창격',
        finishLabel: '쓰러뜨림',
      }
  }
}
