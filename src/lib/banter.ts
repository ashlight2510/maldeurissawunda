import type { PieceType } from './types'
import { PIECE_KO } from './pieces'
import { getSkin, type SkinId } from './skins'
import { resolvePairDuel } from './combatChoreography'

export function openingLine(skinId: SkinId) {
  const lines = getSkin(skinId).openers
  return lines[Math.floor(Math.random() * lines.length)]!
}

export function rivalLine(skinId: SkinId) {
  const lines = getSkin(skinId).taunts
  return lines[Math.floor(Math.random() * lines.length)]!
}

export function combatLine(skinId: SkinId, type: PieceType, defender?: PieceType) {
  if (defender) {
    const pair = resolvePairDuel(type, defender)
    return `${PIECE_KO[type]} → ${PIECE_KO[defender]}: ${pair.hitLabel}`
  }
  const skin = getSkin(skinId)
  const lines = skin.combatLines[type] ?? ['!']
  return `${PIECE_KO[type]}: ${lines[Math.floor(Math.random() * lines.length)]!}`
}

export function quickReplies(skinId: SkinId) {
  return getSkin(skinId).quickReplies
}

export function rivalReplyTo(skinId: SkinId, text: string) {
  const lower = text.toLowerCase()
  if (lower.includes('광고') || lower.includes('premium') || lower.includes('프리미엄')) {
    return '광고 끄면 하단 배너만 사라져.'
  }
  if (skinId === 'adult' && (lower.includes('야') || lower.includes('♥') || lower.includes('세게'))) {
    return '호흡 맞춰. 다음 수는 더 깊게.'
  }
  if (lower.includes('체크') || lower.includes('mate') || lower.includes('메이트')) {
    return rivalLine(skinId)
  }
  return rivalLine(skinId)
}

export function mateLine(skinId: SkinId, winnerIsBlack: boolean) {
  const [blackWin, whiteWin] = getSkin(skinId).mateWin
  return winnerIsBlack ? blackWin : whiteWin
}
