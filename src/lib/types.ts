export type PieceColor = 'w' | 'b'
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
export type GameMode = 'ai' | 'local' | 'ranked'
export type Difficulty = 'casual' | 'duelist' | 'warlord'
export type Screen = 'home' | 'game' | 'premium' | 'matchmaking' | 'friend' | 'nearby'
export type { SkinId } from './skins'

export type BoardPiece = {
  type: PieceType
  color: PieceColor
}

export type SquareCoord = {
  file: number
  rank: number
}

export type ChatMessage = {
  id: string
  from: 'you' | 'rival' | 'herald' | 'piece'
  text: string
  at: number
}

export type CombatEvent = {
  id: string
  from: string
  to: string
  attacker: BoardPiece
  defender: BoardPiece
}

export type LastMove = {
  from: string
  to: string
}
