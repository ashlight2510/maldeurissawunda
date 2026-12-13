import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, Share2 } from 'lucide-react'
import { PieceGlyph } from './PieceGlyph'
import type { CombatEvent } from '../lib/types'
import { PIECE_KO } from '../lib/pieces'
import { getSkin, type SkinId } from '../lib/skins'
import {
  STYLE_FOR,
  STYLE_LABEL,
  WEAPON_FOR,
  WEAPON_LABEL,
  resolveCombatMotion,
  type AttackStyle,
  type WeaponKind,
} from '../lib/combatChoreography'
import { renderCombatClip, shareOrDownloadClip } from '../lib/combatClip'
import { playCombatHit, playUiTap } from '../lib/sound'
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
    return resolveCombatMotion(skin.combat, event.attacker.type, event.defender.type, {
      mature: skin.mature,
    })
  }, [event, skin.combat, skin.mature])
  const isSword = skin.combat.fx === 'clash'
  const isHeat = skin.mature || skin.combat.fx === 'heat'
  const [phase, setPhase] = useState<'approach' | 'clash' | 'finish'>('approach')
  const [clipBusy, setClipBusy] = useState(false)
  const [clipHint, setClipHint] = useState<string | null>(null)
  const [holdDone, setHoldDone] = useState(false)
  const autoCloseRef = useRef<number | null>(null)

  const flavor = resolved?.flavor ?? null
  const combat = resolved
  const weapon = event ? WEAPON_FOR[event.attacker.type] : 'sword'
  const style = resolved?.style ?? 'slash'

  useEffect(() => {
    if (!event || !combat) return
    setPhase('approach')
    setClipHint(null)
    setHoldDone(false)
    setClipBusy(false)
    const d = combat.duration
    const t1 = window.setTimeout(() => {
      setPhase('clash')
      if (isSword) playCombatHit(weapon)
    }, d * (isHeat ? 0.32 : 0.38))
    const t2 = window.setTimeout(() => setPhase('finish'), d * (isHeat ? 0.68 : 0.62))
    // Hold a beat at the end so players can save a clip
    const hold = window.setTimeout(() => setHoldDone(true), d)
    autoCloseRef.current = window.setTimeout(onDone, d + 4200)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(hold)
      if (autoCloseRef.current) window.clearTimeout(autoCloseRef.current)
      autoCloseRef.current = null
    }
  }, [event, onDone, combat, isSword, isHeat, weapon])

  const makeClip = async (share: boolean) => {
    if (!event || clipBusy) return
    playUiTap()
    if (autoCloseRef.current) {
      window.clearTimeout(autoCloseRef.current)
      autoCloseRef.current = null
    }
    setClipBusy(true)
    setClipHint(t.clipWorking)
    try {
      const blob = await renderCombatClip({
        skinId,
        attacker: event.attacker,
        defender: event.defender,
        brand: t.brand,
        subtitle: `${PIECE_KO[event.attacker.type]} ${skin.combatJoiner} ${PIECE_KO[event.defender.type]}`,
      })
      const ext = blob.type.includes('png') ? 'png' : 'webm'
      const result = await shareOrDownloadClip(
        blob,
        `pieces-fight-${Date.now()}.${ext}`,
        share ? 'share' : 'download',
      )
      setClipHint(
        result === 'shared'
          ? t.clipShared
          : result === 'downloaded'
            ? t.clipSaved
            : t.clipFail,
      )
    } catch {
      setClipHint(t.clipFail)
    } finally {
      setClipBusy(false)
      autoCloseRef.current = window.setTimeout(onDone, 1800)
    }
  }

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
                ? screenShakeFor(style)
                : { scale: 1, y: 0, x: 0 }
            }
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{
              duration: phase === 'clash' ? 0.42 : 0.4,
              times: phase === 'clash' ? [0, 0.35, 0.55, 0.75, 1] : undefined,
            }}
          >
            <p
              className={[
                'text-center text-[10px] tracking-[0.28em] uppercase',
                isHeat ? 'font-display text-[var(--ember)]' : 'font-pixel text-[var(--brass)]',
              ].join(' ')}
            >
              {skin.combatTitle}
            </p>
            <p className="text-center text-[11px] text-[var(--parchment-dim)]">
              {isHeat && phase === 'approach' && '가까이… 숨이 닿는다'}
              {isHeat && phase === 'clash' && '밀착 · 포옹 · 숨결'}
              {isHeat && phase === 'finish' && '남는 건 체온뿐'}
              {!isHeat && phase === 'approach' && flavor.approachLabel}
              {!isHeat &&
                phase === 'clash' &&
                `${WEAPON_LABEL[weapon]} · ${STYLE_LABEL[style]} · ${flavor.hitLabel}`}
              {!isHeat && phase === 'finish' && flavor.finishLabel}
            </p>

            <div
              className={[
                'relative flex h-52 w-full items-center justify-center overflow-hidden',
                isSword ? 'combat-stage-mac' : '',
                isHeat ? 'combat-stage-velvet' : '',
              ].join(' ')}
            >
              {isSword && <MacStageFloor />}
              {isHeat && <VelvetHeatStage active={phase !== 'approach'} />}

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
                {isSword && (
                  <WeaponProp kind={weapon} style={style} side="left" duration={combat.duration} />
                )}
              </motion.div>

              {isSword ? (
                <ImpactBursts
                  style={style}
                  duration={combat.duration / 1000}
                  active={phase !== 'approach'}
                  clang={flavor.clang}
                />
              ) : isHeat ? (
                <HeatBurst duration={combat.duration / 1000} active={phase !== 'approach'} />
              ) : (
                <motion.div
                  className="pointer-events-none absolute z-[3] text-4xl text-[var(--ember)]"
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{
                    opacity:
                      combat.fx === 'fade'
                        ? [0, 1, 0]
                        : [0, 1, 1, 0],
                    scale:
                      combat.fx === 'sparkle'
                        ? [0.4, 1.4, 1.1, 1.8]
                        : combat.fx === 'bounce'
                          ? [0.5, 1.5, 1.1, 1.3]
                          : [0.4, 1.3, 1.1, 1.6],
                    rotate: combat.fx === 'sparkle' ? [0, 20, -10, 8, 0] : 0,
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
                    style={STYLE_FOR[WEAPON_FOR[event.defender.type]]}
                    side="right"
                    duration={combat.duration}
                    reactive
                  />
                )}
              </motion.div>

              {isSword && phase === 'finish' && <DustCloud style={style} />}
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
              <p className="text-center text-[11px] tracking-wide text-[var(--ember)]">
                {t.softAdult} · {PIECE_KO[event.attacker.type]} → {PIECE_KO[event.defender.type]}
              </p>
            )}

            {(phase === 'finish' || holdDone) && (
              <div className="mt-2 flex w-full flex-col items-center gap-2">
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    disabled={clipBusy}
                    onClick={() => void makeClip(true)}
                    className="btn-arena btn-arena-primary inline-flex items-center gap-1.5 px-3 py-2 text-xs"
                  >
                    <Share2 size={14} />
                    {clipBusy ? t.clipWorking : t.clipShare}
                  </button>
                  <button
                    type="button"
                    disabled={clipBusy}
                    onClick={() => void makeClip(false)}
                    className="btn-arena btn-arena-ghost inline-flex items-center gap-1.5 px-3 py-2 text-xs"
                  >
                    <Download size={14} />
                    {t.clipSave}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playUiTap()
                      onDone()
                    }}
                    className="btn-arena btn-arena-ghost px-3 py-2 text-xs text-[var(--parchment-dim)]"
                  >
                    {t.clipSkip}
                  </button>
                </div>
                {clipHint && (
                  <p className="text-center text-[11px] text-[var(--brass)]" role="status">
                    {clipHint}
                  </p>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function VelvetHeatStage({ active }: { active: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 50% 70%, rgba(255,61,127,0.35), transparent 65%), linear-gradient(180deg, rgba(40,10,24,0.2), rgba(10,4,8,0.85))',
        }}
      />
      <div className="absolute inset-x-4 bottom-2 h-10 rounded-full bg-[var(--ember)]/20 blur-md" />
      {active &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <motion.span
            key={i}
            className="absolute text-lg text-[var(--ember)]"
            style={{ left: `${12 + i * 14}%`, bottom: '18%' }}
            initial={{ opacity: 0, y: 8, scale: 0.6 }}
            animate={{
              opacity: [0, 1, 0.8, 0],
              y: [8, -28 - i * 6, -48 - i * 8],
              scale: [0.6, 1.1, 0.9],
              rotate: [-10 + i * 8, 12, -6],
            }}
            transition={{ duration: 1.4, delay: i * 0.08, repeat: 1 }}
          >
            ♥
          </motion.span>
        ))}
    </div>
  )
}

function HeatBurst({ duration, active }: { duration: number; active: boolean }) {
  if (!active) return null
  return (
    <>
      <motion.div
        className="pointer-events-none absolute z-[4] h-24 w-24 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,61,127,0.55) 0%, rgba(255,176,200,0.2) 45%, transparent 70%)',
        }}
        initial={{ opacity: 0, scale: 0.3 }}
        animate={{ opacity: [0, 1, 0.7, 0], scale: [0.3, 1.4, 1.9, 2.2] }}
        transition={{ duration: duration * 0.55 }}
      />
      <motion.div
        className="pointer-events-none absolute z-[5] text-5xl text-[var(--ember)]"
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{
          opacity: [0, 1, 1, 0.5, 0],
          scale: [0.4, 1.3, 1.6, 1.4, 1.9],
          rotate: [0, -12, 10, -6, 0],
        }}
        transition={{ duration }}
      >
        ♥
      </motion.div>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="pointer-events-none absolute z-[4] text-2xl text-[var(--brass)]"
          initial={{ opacity: 0, x: 0, y: 0 }}
          animate={{
            opacity: [0, 1, 0],
            x: [(i - 1) * 12, (i - 1) * 36],
            y: [0, -24 - i * 10],
            scale: [0.5, 1.2, 0.8],
          }}
          transition={{ duration: duration * 0.5, delay: 0.12 + i * 0.05 }}
        >
          ♥
        </motion.div>
      ))}
    </>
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
