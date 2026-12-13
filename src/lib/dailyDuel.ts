import { Chess } from 'chess.js'

/** Midgame positions for the daily duel (White to move, player is White). */
const POOLS = [
  'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
  'rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R w KQkq - 0 5',
  'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5',
  'rnbqk2r/ppp1bppp/4pn2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R w KQkq - 2 5',
  'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
  'rnbq1rk1/ppp1ppbp/5np1/3p4/2PP4/2N2NP1/PP2PPBP/R1BQK2R w KQ - 0 7',
  'r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQ - 0 6',
  'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 3',
  'r2qkb1r/pp1npppp/2p2n2/3p1b2/2PP4/2N1PN2/PP3PPP/R1BQKB1R w KQkq - 1 6',
  'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/5NP1/PP2PP1P/RNBQKB1R w KQkq - 0 4',
  'r1bqk2r/2ppbppp/p1n2n2/1p2p3/4P3/1B3N2/PPPP1PPP/RNBQ1RK1 w kq - 0 7',
  'rnbqk2r/pp2ppbp/5np1/2pp4/2P5/2N2NP1/PP1PPPBP/R1BQK2R w KQkq - 0 6',
]

function dayKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function hashDay(key: string) {
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0
  return h
}

export function dailyDuelFen(d = new Date()) {
  const idx = hashDay(dayKey(d)) % POOLS.length
  const fen = POOLS[idx]
  // Validate
  try {
    const c = new Chess(fen)
    if (c.isGameOver()) return POOLS[0]
    return c.fen()
  } catch {
    return POOLS[0]
  }
}

export function dailyDuelId(d = new Date()) {
  return `daily-${dayKey(d)}`
}

const DONE_KEY = 'maldeurissawunda.dailyDuel.done.v1'

export function isDailyDoneToday() {
  try {
    return localStorage.getItem(DONE_KEY) === dayKey()
  } catch {
    return false
  }
}

export function markDailyDone() {
  try {
    localStorage.setItem(DONE_KEY, dayKey())
  } catch {
    /* ignore */
  }
}
