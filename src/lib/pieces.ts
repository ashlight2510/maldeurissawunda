import type { PieceColor, PieceType } from './types'

export const PIECE_LABEL: Record<PieceType, string> = {
  k: 'King',
  q: 'Queen',
  r: 'Rook',
  b: 'Bishop',
  n: 'Knight',
  p: 'Pawn',
}

export const PIECE_KO: Record<PieceType, string> = {
  k: '왕',
  q: '여왕',
  r: '룩',
  b: '비숍',
  n: '나이트',
  p: '폰',
}

export const UNICODE: Record<PieceColor, Record<PieceType, string>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
}

export function pieceName(type: PieceType, color: PieceColor) {
  return `${color === 'w' ? '백' : '흑'} ${PIECE_KO[type]}`
}
