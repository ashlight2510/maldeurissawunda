import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PieceGlyph } from './PieceGlyph'
import type { CombatEvent } from '../lib/types'
import { PIECE_KO } from '../lib/pieces'
import { getSkin, type SkinId } from '../lib/skins'
import {
  WEAPON_FOR,
  WEAPON_LABEL,
  resolveCombatMotion,
  type WeaponKind,
} from '../lib/combatChoreography'
import { playSwordClash } from '../lib/sound'
import { useI18n } from '../lib/i18n/I18nProvider'

type Props = {
  event: CombatEvent | null
  skinId: SkinId
  onDone: () => void
}

export function CombatOverlay({ event, skinId, onDone }: Props) {
  const { t } = useI18n()
  const skin = getSkin(skinId)
  const resolved = useMemo(() => {
    if (!event) return null
    return resolveCombatMotion(skin.combat, event.attacker.type, event.defender.type)
  }, [event, skin.combat])
  const isSword = skin.combat.fx === 'clash'
  const [phase, setPhase] = useState<'approach' | 'clash' | 'finish'>('approach')

  const flavor = resolved?.flavor ?? null
  const combat = resolved
  const weapon = event ? WEAPON_FOR[event.attacker.type] : 'sword'

  useEffect(() => {
    if (!event || !combat) return
    setPhase('approach')
    const d = combat.duration
    const t1 = window.setTimeout(() => {
      setPhase('clash')
      if (isSword) playSwordClash()
    }, d * 0.38)
    const t2 = window.setTimeout(() => setPhase('finish'), d * 0.62)
    const done = window.setTimeout(onDone, d)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(done)
    }
  }, [event, onDone, combat, isSword])

  return (
    <AnimatePresence>
      {event && flavor && combat && (
        <motion.div
          className="absolute inset-0 z-30 flex items-center justify-center bg-[color-mix(in_srgb,var(--ink)_72%,transparent)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative flex w-[min(94vw,440px)] flex-col items-center gap-2 px-3"
            initial={{ scale: 0.92, y: 16 }}
            animate={
              isSword && phase === 'clash'
                ? { scale: [1, 1.04, 0.99, 1], x: [0, -5, 4, -2, 0], y: 0 }
                : { scale: 1, y: 0, x: 0 }
            }
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{
              duration: phase === 'clash' ? 0.42 : 0.4,
              // slow-mo punch on clash frame
              times: phase === 'clash' ? [0, 0.35, 0.55, 0.75, 1] : undefined,
            }}
          >
            <p className="font-pixel text-center text-[10px] text-[var(--brass)] uppercase">
              {skin.combatTitle}
            </p>
            <p className="text-center text-[11px] text-[var(--parchment-dim)]">
              {phase === 'approach' && flavor.approachLabel}
              {phase === 'clash' && `${WEAPON_LABEL[weapon]} · ${flavor.hitLabel}`}
              {phase === 'finish' && flavor.finishLabel}
            </p>

            <div
              className={[
                'relative flex h-52 w-full items-center justify-center overflow-hidden',
                isSword ? 'combat-stage-mac' : '',
              ].join(' ')}
            >
              {isSword && <MacStageFloor />}

              <motion.div
                className="absolute left-[6%] z-[2] w-28"
                animate={{
                  x: combat.attacker.x,
                  y: combat.attacker.y,
                  rotate: combat.attacker.rotate,
                  scale: combat.attacker.scale ?? 1,
                }}
                transition={{
                  duration: combat.duration / 1000,
                  times: isSword
                    ? combat.attacker.x.length >= 6
                      ? [0, 0.28, 0.45, 0.58, 0.78, 1]
                      : [0, 0.3, 0.5, 0.72, 1]
                    : undefined,
                  ease: 'easeInOut',
                }}
              >
                <PieceGlyph
                  type={event.attacker.type}
                  color={event.attacker.color}
                  skinId={skinId}
                  fighting
                  className="h-28 w-28"
                />
                {isSword && <WeaponProp kind={weapon} side="left" duration={combat.duration} />}
              </motion.div>

              {isSword ? (
                <SwordClashBursts
                  duration={combat.duration / 1000}
                  active={phase !== 'approach'}
                  clang={flavor.clang}
                />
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
                  times: isSword
                    ? combat.defender.x.length >= 6
                      ? [0, 0.28, 0.48, 0.68, 0.85, 1]
                      : [0, 0.32, 0.55, 0.78, 1]
                    : undefined,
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
                {isSword && (
                  <WeaponProp
                    kind={WEAPON_FOR[event.defender.type]}
                    side="right"
                    duration={combat.duration}
                  />
                )}
              </motion.div>

              {isSword && phase === 'finish' && <DustCloud />}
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
                {t.combatBattleChess}
              </p>
            )}
            {skin.mature && (
              <p className="text-center text-[11px] text-[var(--ember)]/80">{t.softAdult}</p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function MacStageFloor() {
  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-1 top-6 overflow-hidden rounded-sm border border-[var(--brass-dim)]/40">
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.5)_100%)]" />
    </div>
  )
}

function WeaponProp({
  kind,
  side,
  duration,
}: {
  kind: WeaponKind
  side: 'left' | 'right'
  duration: number
}) {
  const flip = side === 'right'
  return (
    <motion.svg
      viewBox="0 0 48 48"
      className="pointer-events-none absolute top-1 h-12 w-12"
      style={{
        right: flip ? undefined : '-8px',
        left: flip ? '-8px' : undefined,
        transformOrigin: '50% 85%',
      }}
      animate={
        flip
          ? { rotate: [18, 40, -30, 48, 12], x: [0, -5, 8, -3, 0] }
          : { rotate: [-22, -48, 34, -40, -8], x: [0, 5, -8, 3, 0] }
      }
      transition={{ duration: duration / 1000, ease: 'easeInOut' }}
      aria-hidden
    >
      {kind === 'spear' && (
        <>
          <path d={flip ? 'M10 38 L36 8' : 'M38 38 L12 8'} stroke="#d4a35c" strokeWidth="2.2" />
          <path d={flip ? 'M36 8 L40 12 L32 10' : 'M12 8 L8 12 L16 10'} fill="#c45a2c" />
        </>
      )}
      {kind === 'lance' && (
        <>
          <path d={flip ? 'M8 36 L40 10' : 'M40 36 L8 10'} stroke="#e8d5b5" strokeWidth="2.6" />
          <circle cx={flip ? 8 : 40} cy="36" r="2.5" fill="#8b1e1e" />
        </>
      )}
      {kind === 'staff' && (
        <>
          <path d={flip ? 'M12 40 L30 10' : 'M36 40 L18 10'} stroke="#9a7340" strokeWidth="3" />
          <circle cx={flip ? 30 : 18} cy="10" r="4" fill="#d4a35c" opacity="0.9" />
        </>
      )}
      {kind === 'tower' && (
        <rect
          x="16"
          y="8"
          width="16"
          height="28"
          rx="1"
          fill="#5c3d28"
          stroke="#d4a35c"
          strokeWidth="1.5"
        />
      )}
      {kind === 'crown' && (
        <>
          <path d={flip ? 'M10 36 L34 12' : 'M38 36 L14 12'} stroke="#d4a35c" strokeWidth="2.4" />
          <path d="M18 10h12l-2 5H20z" fill="#c45a2c" />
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
          <circle cx={flip ? 10 : 38} cy="38" r="2.4" fill="#8b1e1e" />
        </>
      )}
    </motion.svg>
  )
}

function SwordClashBursts({
  duration,
  active,
  clang,
}: {
  duration: number
  active: boolean
  clang: string
}) {
  if (!active) return null
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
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
            <path
              d="M12 24 L36 24 M24 12 L24 36"
              stroke="#c45a2c"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      ))}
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

function DustCloud() {
  return (
    <motion.div
      className="pointer-events-none absolute bottom-6 z-[3] h-10 w-40 rounded-full bg-[var(--brass)]/25 blur-md"
      initial={{ opacity: 0, scaleX: 0.4 }}
      animate={{ opacity: [0, 0.8, 0], scaleX: [0.4, 1.3, 1.5] }}
      transition={{ duration: 0.7 }}
    />
  )
}
