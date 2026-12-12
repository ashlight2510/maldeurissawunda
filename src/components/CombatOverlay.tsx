import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PieceGlyph } from './PieceGlyph'
import type { CombatEvent } from '../lib/types'
import { PIECE_KO } from '../lib/pieces'
import { getSkin, type SkinId } from '../lib/skins'

type Props = {
  event: CombatEvent | null
  skinId: SkinId
  onDone: () => void
}

export function CombatOverlay({ event, skinId, onDone }: Props) {
  const skin = getSkin(skinId)
  const combat = skin.combat

  useEffect(() => {
    if (!event) return
    const timer = window.setTimeout(onDone, combat.duration)
    return () => window.clearTimeout(timer)
  }, [event, onDone, combat.duration])

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          className="absolute inset-0 z-30 flex items-center justify-center bg-[color-mix(in_srgb,var(--ink)_78%,transparent)] backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative flex w-[min(92vw,420px)] flex-col items-center gap-3 px-4"
            initial={{ scale: 0.86, y: 24 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <p className="font-display text-center text-sm tracking-[0.25em] text-[var(--brass)] uppercase">
              {skin.combatTitle}
            </p>
            <div className="relative flex h-40 w-full items-center justify-center">
              <motion.div
                className="absolute left-[8%] w-28"
                animate={{
                  x: combat.attacker.x,
                  y: combat.attacker.y,
                  rotate: combat.attacker.rotate,
                  scale: combat.attacker.scale ?? 1,
                }}
                transition={{ duration: combat.duration / 1000, ease: 'easeInOut' }}
              >
                <PieceGlyph
                  type={event.attacker.type}
                  color={event.attacker.color}
                  skinId={skinId}
                  fighting
                  className="h-28 w-28"
                />
              </motion.div>
              <motion.div
                className="pointer-events-none absolute text-4xl text-[var(--ember)]"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{
                  opacity:
                    combat.fx === 'fade'
                      ? [0, 1, 0]
                      : combat.fx === 'heat'
                        ? [0, 1, 1, 0.6, 0]
                        : [0, 1, 1, 0],
                  scale:
                    combat.fx === 'sparkle'
                      ? [0.4, 1.4, 1.1, 1.8]
                      : combat.fx === 'bounce'
                        ? [0.5, 1.5, 1.1, 1.3]
                        : combat.fx === 'heat'
                          ? [0.5, 1.2, 1.6, 1.3, 1.8]
                          : [0.4, 1.3, 1.1, 1.6],
                  rotate:
                    combat.fx === 'sparkle' || combat.fx === 'heat' ? [0, 20, -10, 8, 0] : 0,
                }}
                transition={{ duration: combat.duration / 1000 }}
              >
                {combat.fxGlyph}
              </motion.div>
              <motion.div
                className="absolute right-[8%] w-28"
                animate={{
                  x: combat.defender.x,
                  y: combat.defender.y,
                  rotate: combat.defender.rotate,
                  scale: combat.defender.scale ?? 1,
                  opacity: combat.defender.opacity,
                }}
                transition={{ duration: combat.duration / 1000, ease: 'easeInOut' }}
              >
                <PieceGlyph
                  type={event.defender.type}
                  color={event.defender.color}
                  skinId={skinId}
                  fighting
                  className="h-28 w-28"
                />
              </motion.div>
            </div>
            <p className="text-center text-[var(--parchment)]">
              <span className="font-display text-[var(--brass)]">
                {PIECE_KO[event.attacker.type]}
              </span>
              {skin.combatJoiner}
              <span className="font-display text-[var(--ember)]">
                {PIECE_KO[event.defender.type]}
              </span>
              {skin.combatVerb ? ` ${skin.combatVerb}` : ''}
            </p>
            {skin.mature && (
              <p className="text-center text-[11px] tracking-wide text-[var(--ember)]/80 uppercase">
                Soft 19+ scene · fade to velvet
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
