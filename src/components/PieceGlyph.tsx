import type { PieceColor, PieceType } from '../lib/types'
import { getSkin, type SkinId } from '../lib/skins'

export function pieceSrc(skinId: SkinId, color: PieceColor, type: PieceType) {
  return `/pieces/${getSkin(skinId).set}/${color}${type.toUpperCase()}.svg`
}

type Props = { type: PieceType; color: PieceColor; skinId: SkinId; className?: string }

export function PieceGlyph({ type, color, skinId, className = '' }: Props) {
  return (
    <img
      src={pieceSrc(skinId, color, type)}
      alt=""
      draggable={false}
      className={`piece ${className}`}
    />
  )
}
