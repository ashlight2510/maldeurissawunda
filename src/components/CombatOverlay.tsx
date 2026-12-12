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
  const isSword = combat.fx === 'clash'

  useEffect(() => {
    if (!event) return
    const timer = window.setTimeout(onDone, combat.duration)
    return () => window.clearTimeout(timer)
  }, [event, onDone, combat.duration])

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          className="absolute inset-0 z-30 flex items-center justify-center bg-[color-mix(in_srgb,var(--ink)_82%,transparent)] backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative flex w-[min(94vw,440px)] flex-col items-center gap-3 px-3"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <p className="font-display text-center text-sm tracking-[0.25em] text-[var(--brass)] uppercase">
              {skin.combatTitle}
            </p>

            <div
              className={[
                'relative flex h-48 w-full items-center justify-center overflow-hidden',
                isSword ? 'combat-stage-mac' : '',
              ].join(' ')}
            >
              {isSword && <MacStageFloor />}

              {/* Attacker — walk in, then slash */}
              <motion.div
                className="absolute left-[6%] z-[2] w-28"
                animate={{
                  x: combat.attacker.x,
                  y: combat.attacker.y,
                  rotate: combat.attacker.rotate,
                  scale: combat.attacker.scale ?? 1,
                }}
                transition={{ duration: combat.duration / 1000, times: isSword ? [0, 0.35, 0.5, 0.65, 0.8, 1] : undefined, ease: 'easeInOut' }}
              >
                <PieceGlyph
                  type={event.attacker.type}
                  color={event.attacker.color}
                  skinId={skinId}
                  fighting
                  className="h-28 w-28"
                />
                {isSword && <SwordProp side="left" />}
              </motion.div>

              {/* Clash FX */}
              {isSword ? (
                <SwordClashBursts duration={combat.duration / 1000} />
              ) : (
                <motion.div
                  className="pointer-events-none absolute z-[3] text-4xl text-[var(--ember)]"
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
              )}

              {/* Defender — brace, get hit, fall */}
              <motion.div
                className="absolute right-[6%] z-[2] w-28"
                animate={{
                  x: combat.defender.x,
                  y: combat.defender.y,
                  rotate: combat.defender.rotate,
                  scale: combat.defender.scale ?? 1,
                  opacity: combat.defender.opacity,
                }}
                transition={{
                  duration: combat.duration / 1000,
                  times: isSword ? [0, 0.35, 0.55, 0.75, 1] : undefined,
                  ease: 'easeInOut',
                }}
              >
                <PieceGlyph
                  type={event.defender.type}
                  color={event.defender.color}
                  skinId={skinId}
                  fighting
                  className="h-28 w-28"
                />
                {isSword && <SwordProp side="right" />}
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
            {isSword && (
              <p className="text-center text-[11px] text-[var(--parchment-dim)]">
                칸 위에서 칼이 맞부딪친다 — Battle Chess style
              </p>
            )}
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

function MacStageFloor() {
  return (
    <div className="pointer-events-none absolute inset-x-4 bottom-2 top-8 overflow-hidden rounded-sm border border-[var(--brass-dim)]/40">
      <div
        className="absolute inset-0 opacity-90"
        style={{
          backgroundImage: `
            linear-gradient(45deg, #5c3d28 25%, transparent 25%),
            linear-gradient(-45deg, #5c3d28 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #5c3d28 75%),
            linear-gradient(-45deg, transparent 75%, #5c3d28 75%)`,
          backgroundSize: '28px 28px',
          backgroundPosition: '0 0, 0 14px, 14px -14px, -14px 0',
          backgroundColor: '#b8956a',
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.45)_100%)]" />
    </div>
  )
}

function SwordProp({ side }: { side: 'left' | 'right' }) {
  const flip = side === 'right'
  return (
    <motion.svg
      viewBox="0 0 40 40"
      className="pointer-events-none absolute top-2 h-10 w-10"
      style={{
        right: flip ? undefined : '-6px',
        left: flip ? '-6px' : undefined,
        transformOrigin: '50% 80%',
      }}
      animate={
        flip
          ? { rotate: [20, 35, -25, 40, 15], x: [0, -4, 6, -2, 0] }
          : { rotate: [-25, -40, 30, -35, -10], x: [0, 4, -6, 2, 0] }
      }
      transition={{ duration: 2.1, ease: 'easeInOut' }}
      aria-hidden
    >
      <path
        d={flip ? 'M8 32 L28 8' : 'M32 32 L12 8'}
        stroke="#d4a35c"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d={flip ? 'M8 32 L28 8' : 'M32 32 L12 8'}
        stroke="#f3e2c4"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.85"
      />
      <circle cx={flip ? 8 : 32} cy="32" r="2.2" fill="#8b1e1e" />
    </motion.svg>
  )
}

function SwordClashBursts({ duration }: { duration: number }) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="pointer-events-none absolute z-[4]"
          initial={{ opacity: 0, scale: 0.3, rotate: i * 35 - 30 }}
          animate={{
            opacity: [0, 0, 1, 1, 0],
            scale: [0.3, 0.3, 1.2, 1.4, 0.6],
            x: [0, 0, (i - 1) * 18, (i - 1) * 28],
            y: [0, 0, -10 - i * 6, -20 - i * 8],
          }}
          transition={{ duration, times: [0, 0.38, 0.48, 0.62, 0.85] }}
        >
          <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden>
            <path
              d="M6 24 L42 24 M24 6 L24 42 M12 12 L36 36 M36 12 L12 36"
              stroke="#e8d5b5"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.95"
            />
            <path
              d="M10 24 L38 24 M24 10 L24 38"
              stroke="#c45a2c"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      ))}
      <motion.p
        className="pointer-events-none absolute z-[5] font-display text-2xl tracking-widest text-[var(--brass)]"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: [0, 0, 1, 0], scale: [0.6, 0.6, 1.3, 1.6] }}
        transition={{ duration, times: [0, 0.42, 0.52, 0.7] }}
      >
        CLANG!
      </motion.p>
    </>
  )
}
