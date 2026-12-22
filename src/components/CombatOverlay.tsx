import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Share2 } from 'lucide-react'
import { PieceGlyph } from './PieceGlyph'
import type { CombatEvent } from '../lib/types'
import { PIECE_KO, PIECE_LABEL } from '../lib/pieces'
import type { SkinId } from '../lib/skins'
import {
  STYLE_FOR,
  WEAPON_FOR,
  resolveCombatMotion,
  type AttackStyle,
  type WeaponKind,
} from '../lib/combatChoreography'
import { playCombatHit } from '../lib/sound'
import { hapticCombat } from '../lib/haptics'
import { useI18n } from '../lib/i18n/I18nProvider'

type Props = {
  event: CombatEvent | null
  skinId: SkinId
  quick?: boolean
  onDone: () => void
}

const EN_STYLE: Record<AttackStyle, string> = {
  slash: 'Slash',
  thrust: 'Thrust',
  charge: 'Charge',
  smash: 'Smash',
  ram: 'Ram',
  overhead: 'Overhead',
}

/** Plays one capture as a short bout. Tap anywhere to skip. */
export function CombatOverlay({ event, skinId, quick = false, onDone }: Props) {
  const { t, locale } = useI18n()
  const combat = useMemo(() => {
    if (!event) return null
    const motion = resolveCombatMotion(event.attacker.type, event.defender.type)
    return quick ? { ...motion, duration: Math.round(motion.duration * 0.45) } : motion
  }, [event, quick])
  const [phase, setPhase] = useState<'approach' | 'clash' | 'finish'>('approach')
  const [clipBusy, setClipBusy] = useState(false)
  const [clipHint, setClipHint] = useState<string | null>(null)
  const closeTimer = useRef<number | undefined>(undefined)
  const weapon = event ? WEAPON_FOR[event.attacker.type] : 'sword'

  useEffect(() => {
    if (!event || !combat) return
    setPhase('approach')
    setClipHint(null)
    setClipBusy(false)
    const d = combat.duration
    const clash = window.setTimeout(() => {
      setPhase('clash')
      playCombatHit(weapon)
      void hapticCombat()
    }, d * 0.38)
    const finish = window.setTimeout(() => setPhase('finish'), d * 0.62)
    closeTimer.current = window.setTimeout(onDone, d + 200)
    return () => {
      window.clearTimeout(clash)
      window.clearTimeout(finish)
      window.clearTimeout(closeTimer.current)
    }
  }, [event, onDone, combat, weapon])

  const makeClip = async () => {
    if (!event || clipBusy) return
    window.clearTimeout(closeTimer.current)
    setClipBusy(true)
    setClipHint(t.clipWorking)
    try {
      const { renderCombatClip, shareOrDownloadClip } = await import('../lib/combatClip')
      const blob = await renderCombatClip({
        skinId,
        attacker: event.attacker,
        defender: event.defender,
        brand: t.brand,
        subtitle: `${PIECE_KO[event.attacker.type]} vs ${PIECE_KO[event.defender.type]}`,
      })
      const ext = blob.type.includes('png') ? 'png' : 'webm'
      const result = await shareOrDownloadClip(blob, `pieces-fight-${Date.now()}.${ext}`, 'share')
      setClipHint(
        result === 'shared' ? t.clipShared : result === 'downloaded' ? t.clipSaved : t.clipFail,
      )
    } catch {
      setClipHint(t.clipFail)
    } finally {
      setClipBusy(false)
      closeTimer.current = window.setTimeout(onDone, 1500)
    }
  }

  const names = locale === 'ko' ? PIECE_KO : PIECE_LABEL
  return (
    <AnimatePresence>
      {event && combat && (
        <motion.div
          className="fight"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => {
            if (!clipBusy) onDone()
          }}
        >
          <motion.div
            className="fight__card"
            initial={{ scale: 0.85, rotate: -2 }}
            animate={phase === 'clash' ? screenShakeFor(combat.style) : { scale: 1, x: 0, y: 0, rotate: 0 }}
            transition={{ duration: phase === 'clash' ? 0.42 : 0.25 }}
          >
            <p className="fight__title">
              <span>{names[event.attacker.type]}</span>
              <b>VS</b>
              <span>{names[event.defender.type]}</span>
            </p>
            <div className="fight__stage">
              <motion.div
                className="fight__piece fight__piece--left"
                animate={{
                  x: combat.attacker.x,
                  y: combat.attacker.y,
                  rotate: combat.attacker.rotate,
                  scale: combat.attacker.scale ?? 1,
                }}
                transition={{ duration: combat.duration / 1000, ease: 'easeInOut' }}
              >
                <PieceGlyph type={event.attacker.type} color={event.attacker.color} skinId={skinId} />
                <WeaponProp kind={weapon} style={combat.style} side="left" duration={combat.duration} />
              </motion.div>
              <ImpactBursts
                style={combat.style}
                duration={combat.duration / 1000}
                active={phase !== 'approach'}
                clang={combat.flavor.clang}
              />
              <motion.div
                className="fight__piece fight__piece--right"
                animate={{
                  x: combat.defender.x,
                  y: combat.defender.y,
                  rotate: combat.defender.rotate,
                  scale: combat.defender.scale ?? 1,
                  opacity: combat.defender.opacity,
                }}
                transition={{ duration: combat.duration / 1000, ease: 'easeInOut' }}
              >
                <PieceGlyph type={event.defender.type} color={event.defender.color} skinId={skinId} />
                <WeaponProp
                  kind={WEAPON_FOR[event.defender.type]}
                  style={STYLE_FOR[WEAPON_FOR[event.defender.type]]}
                  side="right"
                  duration={combat.duration}
                  reactive
                />
              </motion.div>
              {phase === 'finish' && <DustCloud style={combat.style} />}
            </div>
            <p className="fight__call" role="status">
              {clipHint ??
                (locale === 'en'
                  ? EN_STYLE[combat.style]
                  : phase === 'approach'
                    ? combat.flavor.approachLabel
                    : phase === 'clash'
                      ? combat.flavor.hitLabel
                      : combat.flavor.finishLabel)}
            </p>
            {__ONLINE__ && !quick && (
              <button
                type="button"
                className="fight__clip"
                disabled={clipBusy}
                onClick={(e) => {
                  e.stopPropagation()
                  void makeClip()
                }}
              >
                <Share2 size={14} /> {t.clipShare}
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function screenShakeFor(style: AttackStyle) {
  switch (style) {
    case 'ram':
      return { scale: [1, 1.06, 0.97, 1.02, 1], x: [0, 8, -7, 3, 0], y: [0, 2, -1, 0, 0] }
    case 'charge':
      return { scale: [1, 1.05, 0.98, 1.02, 1], x: [0, -6, 5, -2, 0], y: [0, 4, -3, 1, 0] }
    case 'thrust':
      return { scale: [1, 1.03, 0.99, 1], x: [0, 6, -3, 0], y: 0 }
    case 'smash':
    case 'overhead':
      return { scale: [1, 1.04, 0.98, 1.01, 1], x: [0, -3, 4, -2, 0], y: [0, 6, -2, 1, 0] }
    default:
      return { scale: [1, 1.04, 0.99, 1], x: [0, -5, 4, -2, 0], y: 0 }
  }
}

function weaponMotion(
  style: AttackStyle,
  side: 'left' | 'right',
  reactive: boolean,
): { rotate: number[]; x: number[]; y: number[]; scale?: number[] } {
  const flip = side === 'right' ? -1 : 1
  if (reactive) {
    // Defender: brief parry / recoil, not a full attack mirror
    switch (style) {
      case 'ram':
        return { rotate: [0, 0, 0, 0], x: [0, -4 * flip, 10 * flip, 0], y: [0, 0, 2, 0] }
      case 'thrust':
        return { rotate: [12 * flip, 18 * flip, -8 * flip, 10 * flip], x: [0, -3 * flip, 6 * flip, 0], y: [0, 2, 0, 0] }
      default:
        return {
          rotate: [16 * flip, 28 * flip, -18 * flip, 10 * flip],
          x: [0, -4 * flip, 6 * flip, 0],
          y: [0, -2, 3, 0],
        }
    }
  }

  switch (style) {
    case 'thrust':
      // Straight poke — almost no arc
      return {
        rotate: [-8 * flip, -6 * flip, -4 * flip, -10 * flip, -6 * flip],
        x: [0, 4 * flip, 22 * flip, 6 * flip, 0],
        y: [4, 2, 0, 3, 4],
        scale: [1, 1, 1.15, 1.05, 1],
      }
    case 'charge':
      // Wind-up back, then long jab with bounce
      return {
        rotate: [-18 * flip, -28 * flip, 8 * flip, -12 * flip, -6 * flip],
        x: [0, -8 * flip, 26 * flip, 10 * flip, 0],
        y: [0, -10, 4, -2, 0],
        scale: [1, 0.95, 1.2, 1.05, 1],
      }
    case 'smash':
      // Raise high, slam down diagonally
      return {
        rotate: [-20 * flip, -70 * flip, 35 * flip, 10 * flip, -8 * flip],
        x: [0, -4 * flip, 14 * flip, 4 * flip, 0],
        y: [0, -16, 10, 2, 0],
        scale: [1, 1.05, 1.18, 1.05, 1],
      }
    case 'ram':
      // No swing — battering block slides forward
      return {
        rotate: [0, 0, 2 * flip, 0, 0],
        x: [0, -6 * flip, 20 * flip, 8 * flip, 0],
        y: [0, 0, 1, 0, 0],
        scale: [1, 1.08, 1.25, 1.1, 1],
      }
    case 'overhead':
      // Slow raise, heavy drop
      return {
        rotate: [-15 * flip, -85 * flip, -90 * flip, 25 * flip, -5 * flip],
        x: [0, -2 * flip, 0, 12 * flip, 0],
        y: [0, -20, -22, 8, 0],
        scale: [1, 1.05, 1.08, 1.2, 1],
      }
    case 'slash':
    default:
      // Multi-arc cut
      return {
        rotate: [-22 * flip, -55 * flip, 40 * flip, -48 * flip, -8 * flip],
        x: [0, 5 * flip, -8 * flip, 4 * flip, 0],
        y: [0, -6, 4, -3, 0],
        scale: [1, 1.05, 1.12, 1.08, 1],
      }
  }
}

function WeaponProp({
  kind,
  style,
  side,
  duration,
  reactive = false,
}: {
  kind: WeaponKind
  style: AttackStyle
  side: 'left' | 'right'
  duration: number
  reactive?: boolean
}) {
  const flip = side === 'right'
  const anim = weaponMotion(style, side, reactive)

  return (
    <motion.svg
      viewBox="0 0 48 48"
      className="pointer-events-none absolute top-1 h-12 w-12"
      style={{
        right: flip ? undefined : '-8px',
        left: flip ? '-8px' : undefined,
        transformOrigin: style === 'ram' ? '50% 50%' : '50% 85%',
      }}
      animate={{
        rotate: anim.rotate,
        x: anim.x,
        y: anim.y,
        scale: anim.scale ?? 1,
      }}
      transition={{ duration: duration / 1000, ease: 'easeInOut' }}
      aria-hidden
    >
      {kind === 'spear' && (
        <>
          <path d={flip ? 'M10 38 L38 6' : 'M38 38 L10 6'} stroke="#9a7340" strokeWidth="2" />
          <path d={flip ? 'M38 6 L42 11 L33 9' : 'M10 6 L6 11 L15 9'} fill="#c45a2c" />
          <circle cx={flip ? 11 : 37} cy="36" r="1.8" fill="#5c3d28" />
        </>
      )}
      {kind === 'lance' && (
        <>
          <path d={flip ? 'M6 38 L42 8' : 'M42 38 L6 8'} stroke="#e8d5b5" strokeWidth="2.8" />
          <path d={flip ? 'M42 8 L46 14 L36 11' : 'M6 8 L2 14 L12 11'} fill="#8b1e1e" />
          <rect
            x={flip ? 4 : 38}
            y="34"
            width="6"
            height="8"
            rx="1"
            fill="#5c3d28"
            transform={flip ? undefined : undefined}
          />
        </>
      )}
      {kind === 'staff' && (
        <>
          <path d={flip ? 'M14 42 L28 6' : 'M34 42 L20 6'} stroke="#9a7340" strokeWidth="3.2" />
          <circle cx={flip ? 28 : 20} cy="7" r="4.5" fill="#d4a35c" />
          <path
            d={flip ? 'M24 3 L28 7 L32 3 M28 7 V12' : 'M16 3 L20 7 L24 3 M20 7 V12'}
            stroke="#c8f06a"
            strokeWidth="1.4"
            fill="none"
          />
        </>
      )}
      {kind === 'tower' && (
        <>
          {/* battering ram / wall face — not a sword */}
          <rect x="10" y="14" width="28" height="20" rx="2" fill="#5c3d28" stroke="#d4a35c" strokeWidth="1.6" />
          <path d="M14 14 V10 H18 V14 M22 14 V8 H26 V14 M30 14 V10 H34 V14" fill="#d4a35c" />
          <rect x={flip ? 6 : 34} y="18" width="8" height="12" rx="1" fill="#3a2818" stroke="#c45a2c" strokeWidth="1" />
        </>
      )}
      {kind === 'crown' && (
        <>
          <path d={flip ? 'M12 40 L30 8' : 'M36 40 L18 8'} stroke="#d4a35c" strokeWidth="3" strokeLinecap="round" />
          <path d={flip ? 'M24 4 L30 8 L34 5 L30 12 H24 Z' : 'M24 4 L18 8 L14 5 L18 12 H24 Z'} fill="#c45a2c" />
          <circle cx={flip ? 27 : 21} cy="6" r="1.6" fill="#c8f06a" />
        </>
      )}
      {(kind === 'sword' || !kind) && (
        <>
          <path
            d={flip ? 'M10 38 L36 10' : 'M38 38 L12 10'}
            stroke="#d4a35c"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d={flip ? 'M10 38 L36 10' : 'M38 38 L12 10'}
            stroke="#f3e2c4"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path d={flip ? 'M8 34 H16' : 'M32 34 H40'} stroke="#8b1e1e" strokeWidth="2.2" />
          <circle cx={flip ? 10 : 38} cy="38" r="2.4" fill="#8b1e1e" />
        </>
      )}
    </motion.svg>
  )
}

function ImpactBursts({
  style,
  duration,
  active,
  clang,
}: {
  style: AttackStyle
  duration: number
  active: boolean
  clang: string
}) {
  if (!active) return null

  return (
    <>
      {style === 'thrust' && <PierceStreak duration={duration} />}
      {style === 'charge' && <HoofBurst duration={duration} />}
      {style === 'smash' && <HolyRing duration={duration} />}
      {style === 'ram' && <RubbleBurst duration={duration} />}
      {style === 'overhead' && <CrownFlash duration={duration} />}
      {(style === 'slash' || style === 'charge') && <SparkStars duration={duration} count={style === 'slash' ? 4 : 2} />}

      <motion.p
        className="pointer-events-none absolute z-[5] font-display text-3xl tracking-[0.2em] text-[var(--brass)]"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: [0, 1, 0], scale: [0.5, 1.35, 1.7] }}
        transition={{ duration: 0.55 }}
      >
        {clang}
      </motion.p>
    </>
  )
}

function SparkStars({ duration, count }: { duration: number; count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <motion.div
          key={i}
          className="pointer-events-none absolute z-[4]"
          initial={{ opacity: 0, scale: 0.2, rotate: i * 28 - 40 }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [0.2, 1.15, 1.45, 0.5],
            x: [(i - 1.5) * 10, (i - 1.5) * 26],
            y: [-4, -18 - i * 7],
          }}
          transition={{ duration: duration * 0.45, delay: i * 0.04 }}
        >
          <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden>
            <path
              d="M6 24 L42 24 M24 6 L24 42 M12 12 L36 36 M36 12 L12 36"
              stroke="#e8d5b5"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      ))}
    </>
  )
}

function PierceStreak({ duration }: { duration: number }) {
  return (
    <motion.div
      className="pointer-events-none absolute z-[4] h-1.5 w-28 rounded-full"
      style={{
        background: 'linear-gradient(90deg, transparent, #e8d5b5 40%, #c45a2c 70%, transparent)',
      }}
      initial={{ opacity: 0, scaleX: 0.2, x: -20 }}
      animate={{ opacity: [0, 1, 0.8, 0], scaleX: [0.2, 1.4, 1.6, 0.8], x: [-20, 8, 18] }}
      transition={{ duration: duration * 0.4 }}
    />
  )
}

function HoofBurst({ duration }: { duration: number }) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="pointer-events-none absolute z-[4] h-3 w-3 rounded-full bg-[#5c3d28]"
          initial={{ opacity: 0, y: 0, x: 0 }}
          animate={{
            opacity: [0, 1, 0],
            y: [0, 18 + i * 6],
            x: [(i - 1) * 8, (i - 1) * 22],
            scale: [0.5, 1.2, 0.4],
          }}
          transition={{ duration: duration * 0.4, delay: i * 0.03 }}
        />
      ))}
      <motion.div
        className="pointer-events-none absolute z-[3] h-8 w-8 rounded-full border-2 border-[var(--ember)]"
        initial={{ opacity: 0, scale: 0.3 }}
        animate={{ opacity: [0, 0.9, 0], scale: [0.3, 1.6, 2] }}
        transition={{ duration: duration * 0.35 }}
      />
    </>
  )
}

function HolyRing({ duration }: { duration: number }) {
  return (
    <>
      <motion.div
        className="pointer-events-none absolute z-[4] h-16 w-16 rounded-full border-2 border-[var(--brass)]"
        initial={{ opacity: 0, scale: 0.2 }}
        animate={{ opacity: [0, 1, 0.4, 0], scale: [0.2, 1.1, 1.6, 2] }}
        transition={{ duration: duration * 0.45 }}
      />
      <motion.div
        className="pointer-events-none absolute z-[4] text-[var(--brass)]"
        initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
        animate={{ opacity: [0, 1, 0], scale: [0.4, 1.3, 1.6], rotate: [-20, 10, 0] }}
        transition={{ duration: duration * 0.4 }}
      >
        <svg viewBox="0 0 32 32" className="h-10 w-10" aria-hidden>
          <path d="M16 4 V28 M4 16 H28 M8 8 L24 24 M24 8 L8 24" stroke="currentColor" strokeWidth="2" />
        </svg>
      </motion.div>
    </>
  )
}

function RubbleBurst({ duration }: { duration: number }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          className="pointer-events-none absolute z-[4]"
          initial={{ opacity: 0, x: 0, y: 0, rotate: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: [(i - 2) * 4, (i - 2) * 18],
            y: [0, -8 - (i % 3) * 10, 14 + i * 4],
            rotate: [0, i * 40, i * 70],
          }}
          transition={{ duration: duration * 0.5, delay: i * 0.02 }}
        >
          <div
            className="h-2.5 w-3 bg-[#5c3d28]"
            style={{ clipPath: i % 2 === 0 ? 'polygon(0 0, 100% 20%, 80% 100%, 10% 90%)' : undefined }}
          />
        </motion.div>
      ))}
      <motion.div
        className="pointer-events-none absolute bottom-[38%] z-[3] h-3 w-24 rounded-full bg-black/35 blur-sm"
        initial={{ opacity: 0, scaleX: 0.3 }}
        animate={{ opacity: [0, 0.8, 0], scaleX: [0.3, 1.4, 1.6] }}
        transition={{ duration: duration * 0.4 }}
      />
    </>
  )
}

function CrownFlash({ duration }: { duration: number }) {
  return (
    <>
      <motion.div
        className="pointer-events-none absolute z-[4] h-20 w-1 rounded-full bg-[var(--brass)]"
        initial={{ opacity: 0, scaleY: 0.2, y: -20 }}
        animate={{ opacity: [0, 1, 0.6, 0], scaleY: [0.2, 1.4, 1, 0.6], y: [-20, 0, 8] }}
        transition={{ duration: duration * 0.4 }}
      />
      <motion.svg
        viewBox="0 0 48 24"
        className="pointer-events-none absolute z-[5] h-8 w-16 text-[var(--brass)]"
        initial={{ opacity: 0, y: -8, scale: 0.6 }}
        animate={{ opacity: [0, 1, 0], y: [-8, -18, -24], scale: [0.6, 1.2, 1.4] }}
        transition={{ duration: duration * 0.45 }}
        aria-hidden
      >
        <path d="M4 18 L10 6 L16 14 L24 4 L32 14 L38 6 L44 18 Z" fill="currentColor" opacity="0.9" />
      </motion.svg>
    </>
  )
}

function DustCloud({ style }: { style: AttackStyle }) {
  const wide = style === 'ram' || style === 'charge'
  return (
    <motion.div
      className={[
        'pointer-events-none absolute bottom-6 z-[3] rounded-full bg-[var(--brass)]/25 blur-md',
        wide ? 'h-12 w-48' : 'h-10 w-40',
      ].join(' ')}
      initial={{ opacity: 0, scaleX: 0.4 }}
      animate={{ opacity: [0, 0.8, 0], scaleX: [0.4, 1.3, 1.5] }}
      transition={{ duration: 0.7 }}
    />
  )
}
