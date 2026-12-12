import type { PieceType } from './types'
import { PIECE_KO } from './pieces'

const OPENERS = [
  '전장에 오신 걸 환영하오. 말이 스스로 싸운다네.',
  '1988년 아레나의 불꽃이 다시 켜졌군.',
  '한 수 한 수가 결투요. 채팅으로도 도발 가능하오.',
]

const RIVAL_TAUNTS = [
  '그 수… 꽤 대담하군.',
  '내 나이트가 이미 냄새를 맡았다.',
  '광고를 끄고 싸우고 싶다면 프리미엄을 살펴보게.',
  '체크를 두려워하는가?',
  '폰 한 명이 왕국을 뒤집기도 하지.',
  '느리게 두면 내가 먼저 피를 본다.',
]

const PIECE_LINES: Record<PieceType, string[]> = {
  p: ['보병도 칼은 든다!', '전진! 그리고 또 전진!'],
  n: ['말발굽이 울린다!', '옆구리로 파고든다!'],
  b: ['대각선은 내 성역이다.', '성스러운 일격!'],
  r: ['성벽이 무너진다!', '직선으로 꿰뚫는다!'],
  q: ['여왕의 심판이다.', '전장을 지배하리라.'],
  k: ['왕좌는 물러서지 않는다.', '최후의 명령이다!'],
}

const YOU_QUICK = [
  '잘 싸워라!',
  '그 룩은 내 거다',
  '체크메이트 간다',
  '긴장해 봐',
  '한 판 더?',
  '광고 거슬려…',
]

export function openingLine() {
  return OPENERS[Math.floor(Math.random() * OPENERS.length)]!
}

export function rivalLine() {
  return RIVAL_TAUNTS[Math.floor(Math.random() * RIVAL_TAUNTS.length)]!
}

export function combatLine(type: PieceType) {
  const lines = PIECE_LINES[type]
  return `${PIECE_KO[type]}: ${lines[Math.floor(Math.random() * lines.length)]!}`
}

export function quickReplies() {
  return YOU_QUICK
}

export function rivalReplyTo(text: string) {
  const lower = text.toLowerCase()
  if (lower.includes('광고') || lower.includes('premium') || lower.includes('프리미엄')) {
    return '프리미엄이면 광고 없이 검만 남는다네.'
  }
  if (lower.includes('체크') || lower.includes('mate') || lower.includes('메이트')) {
    return '말이 끝나기 전에 말부터 움직이게.'
  }
  if (lower.includes('잘') || lower.includes('싸')) {
    return '흥, 아직 워밍업이다.'
  }
  return rivalLine()
}
