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

function pick(lines: string[]) {
  return lines[Math.floor(Math.random() * lines.length)]!
}

/** Local/AI banter replies. Online rooms will sync real opponent chat separately. */
export function rivalReplyTo(skinId: SkinId, text: string) {
  const lower = text.toLowerCase()
  const skin = getSkin(skinId)

  if (lower.includes('광고') || lower.includes('premium') || lower.includes('프리미엄')) {
    return pick(['광고 끄면 배너만 사라져.', '돈 내고 집중할 거면 광고 꺼.', '배너보다 네 수가 거슬려.'])
  }
  if (skinId === 'adult' && (lower.includes('야') || lower.includes('♥') || lower.includes('세게'))) {
    return pick(['호흡 맞춰. 다음 수는 더 깊게.', '말만 야하지 말고 수도 세게.', '…좋아. 더 가까이.'])
  }
  if (lower.includes('쫄') || lower.includes('scared') || lower.includes('무섭')) {
    return pick(['쫄긴. 네가 먼저 흔들렸잖아.', '무서우면 기권해.', '말만 세게 하지 마.'])
  }
  if (lower.includes('실수') || lower.includes('blunder') || lower.includes('ㅋㅋ')) {
    return pick(['실수? 그거 내 계획인데.', '웃어. 메이트 직전이야.', 'ㅋㅋ 그 수 감사하다.'])
  }
  if (lower.includes('룩') || lower.includes('rook')) {
    return pick(['룩은 아직 내 거야.', '그 룩 넘보면 다쳐.', '파일 열어두고 큰소리네.'])
  }
  if (lower.includes('메이트') || lower.includes('mate') || lower.includes('체크')) {
    return pick([rivalLine(skinId), '메이트? 꿈은 크네.', '체크 외치기 전에 판부터 봐.'])
  }
  if (lower.includes('잘') || lower.includes('nice') || lower.includes('나이스') || lower.includes('gg')) {
    return pick(['아직 안 끝났어.', '칭찬은 메이트 후에.', 'ㄱㅅ. 다음 수도 막아봐.'])
  }

  // Skin-flavored fallbacks mixed with taunts
  const extras = [
    '채팅은 무료, 말은 유료야.',
    '말 많으면 폰이 먼저 간다.',
    '도발 좋아. 실력도 따라와.',
    '한 수 더 두고 떠들어.',
  ]
  if (skinId === 'slime') {
    return pick([...skin.taunts, '보잉~ 아직 안 끝났어!', '말랑하게 봐주지 마~'])
  }
  if (skinId === 'anime') {
    return pick([...skin.taunts, '앵콜은 메이트 후에☆', '그 대사, 연습했어?'])
  }
  if (skinId === 'pixel') {
    return pick([...skin.taunts, '픽셀 단위로 봐줄게.', '흐릿한 변명은 NG.'])
  }
  return pick([...skin.taunts, ...extras])
}

export function mateLine(skinId: SkinId, winnerIsBlack: boolean) {
  const [blackWin, whiteWin] = getSkin(skinId).mateWin
  return winnerIsBlack ? blackWin : whiteWin
}
