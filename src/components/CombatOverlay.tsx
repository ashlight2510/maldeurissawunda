import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PieceGlyph } from './PieceGlyph'
import type { CombatEvent } from '../lib/types'
import { PIECE_KO } from '../lib/pieces'

type Props = {
  event: CombatEvent | null
  onDone: () => void
}

export function CombatOverlay({ event, onDone }: Props) {
  useEffect(() => {
    if (!event) return
    const timer = window.setTimeout(onDone, 1450)
    return () => window.clearTimeout(timer)
  }, [event, onDone])

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#0a0604]/78 backdrop-blur-[2px]"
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
              Arena Duel
            </p>
            <div className="relative flex h-40 w-full items-center justify-center">
              <motion.div
                className="absolute left-[8%] w-28"
                animate={{
                  x: [0, 36, 28, 52, 40],
                  y: [0, -8, 6, -4, 0],
                  rotate: [0, -12, 8, -6, 0],
                }}
                transition={{ duration: 1.35, ease: 'easeInOut' }}
              >
                <PieceGlyph
                  type={event.attacker.type}
                  color={event.attacker.color}
                  fighting
                  className="h-28 w-28"
                />
              </motion.div>
              <motion.div
                className="pointer-events-none absolute text-4xl text-[var(--ember)]"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.3, 1.1, 1.6] }}
                transition={{ duration: 1.35, times: [0, 0.25, 0.7, 1] }}
              >
                ✦
              </motion.div>
              <motion.div
                className="absolute right-[8%] w-28"
                animate={{
                  x: [0, -30, -18, -48, 20],
                  y: [0, 10, -6, 14, 40],
                  rotate: [0, 10, -14, 20, 40],
                  opacity: [1, 1, 1, 0.7, 0],
                }}
                transition={{ duration: 1.35, ease: 'easeInOut' }}
              >
                <PieceGlyph
                  type={event.defender.type}
                  color={event.defender.color}
                  fighting
                  className="h-28 w-28"
                />
              </motion.div>
            </div>
            <p className="text-center text-[var(--parchment)]">
              <span className="font-display text-[var(--brass)]">
                {PIECE_KO[event.attacker.type]}
              </span>
              이(가){' '}
              <span className="font-display text-[var(--ember)]">
                {PIECE_KO[event.defender.type]}
              </span>
              을(를) 쓰러뜨렸다
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
