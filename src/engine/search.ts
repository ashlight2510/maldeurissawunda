import {
  BISHOP,
  KING,
  KNIGHT,
  PAWN,
  Position,
  QUEEN,
  ROOK,
  moveFrom,
  movePromo,
  moveTo,
  moveToUci,
} from './position'

export const MATE = 30000
const VALUE = [0, 100, 320, 330, 500, 900, 0]

// Piece-square tables, seen from White with rank 8 on the first row.
const PST: Record<number, number[]> = {
  [PAWN]: [
    0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5,
    10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20,
    -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0,
  ],
  [KNIGHT]: [
    -50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10,
    0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10,
    5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50,
  ],
  [BISHOP]: [
    -20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0,
    -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10,
    -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20,
  ],
  [ROOK]: [
    0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0,
    0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0,
    5, 5, 0, 0, 0,
  ],
  [QUEEN]: [
    -20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10,
    -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0,
    0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20,
  ],
  [KING]: [
    -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40,
    -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30,
    -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0,
    10, 30, 20,
  ],
}
const KING_END = [
  -50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30,
  20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10,
  20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50,
]
const PASSED = [0, 5, 10, 20, 35, 60, 100, 0]
const PHASE = [0, 0, 1, 1, 2, 4, 0]

function cell(sq: number, color: number) {
  const rank = sq >> 4
  return (color ? rank : 7 - rank) * 8 + (sq & 7)
}

/** Centipawns from the side to move. */
export function evaluate(p: Position) {
  const b = p.board
  const score = [0, 0]
  const bishops = [0, 0]
  const pawnFiles = [new Uint8Array(10), new Uint8Array(10)]
  /** most advanced enemy-blocking rank per file, used for passed pawns */
  const lowest = [new Uint8Array(10).fill(9), new Uint8Array(10).fill(9)]
  const pawns: number[] = []
  const rooks: number[] = []
  let phase = 0
  for (let sq = 0; sq < 120; sq++) {
    if (sq & 0x88) {
      sq += 7
      continue
    }
    const piece = b[sq]!
    if (!piece) continue
    const type = piece & 7
    const color = piece & 8
    const side = color >> 3
    phase += PHASE[type]!
    if (type === KING) continue
    score[side]! += VALUE[type]! + PST[type]![cell(sq, color)]!
    if (type === PAWN) {
      const f = (sq & 7) + 1
      pawnFiles[side]![f]!++
      const rank = side ? 7 - (sq >> 4) : sq >> 4
      lowest[side]![f] = Math.min(lowest[side]![f]!, rank)
      pawns.push(sq)
    } else if (type === BISHOP) bishops[side]!++
    else if (type === ROOK) rooks.push(sq)
  }
  for (const sq of pawns) {
    const side = b[sq]! >> 3
    const f = (sq & 7) + 1
    const rank = side ? 7 - (sq >> 4) : sq >> 4
    if (pawnFiles[side]![f]! > 1) score[side]! -= 10
    if (!pawnFiles[side]![f - 1] && !pawnFiles[side]![f + 1]) score[side]! -= 12
    const foe = lowest[side ^ 1]!
    if (7 - foe[f]! <= rank && 7 - foe[f - 1]! <= rank && 7 - foe[f + 1]! <= rank)
      score[side]! += PASSED[rank]!
  }
  for (const sq of rooks) {
    const side = b[sq]! >> 3
    const f = (sq & 7) + 1
    if (!pawnFiles[side]![f]) score[side]! += pawnFiles[side ^ 1]![f] ? 10 : 20
  }
  const mid = Math.min(24, phase)
  for (const side of [0, 1]) {
    if (bishops[side]! > 1) score[side]! += 30
    const k = p.kings[side]!
    const c = cell(k, side << 3)
    score[side]! += (PST[KING]![c]! * mid + KING_END[c]! * (24 - mid)) / 24
    if (mid > 10) {
      const f = (k & 7) + 1
      for (let i = f - 1; i <= f + 1; i++)
        if (i > 0 && i < 9 && !pawnFiles[side]![i]) score[side]! -= 14
    }
  }
  // Drive a bare king to the edge so won endings actually finish.
  const lead = score[0]! - score[1]!
  if (mid < 8 && Math.abs(lead) > 400) {
    const win = lead > 0 ? 0 : 1
    const loser = p.kings[win ^ 1]!
    const winner = p.kings[win]!
    const edge = Math.max(Math.abs((loser & 7) * 2 - 7), Math.abs((loser >> 4) * 2 - 7))
    const gap = Math.max(
      Math.abs((loser & 7) - (winner & 7)),
      Math.abs((loser >> 4) - (winner >> 4)),
    )
    score[win]! += edge * 6 + (7 - gap) * 8
  }
  const total = Math.round(score[0]! - score[1]!)
  return (p.turn ? -total : total) + 8
}

type Entry = { lo: number; hi: number; depth: number; score: number; bound: number; move: number }
const TT_SIZE = 1 << 17

export type RootMove = { uci: string; score: number }

class Timeout extends Error {}

export class Searcher {
  private tt: (Entry | undefined)[] = new Array(TT_SIZE)
  private killers: number[][] = Array.from({ length: 64 }, () => [0, 0])
  private history = new Int32Array(16 * 128)
  private deadline = Infinity
  nodes = 0
  private pos: Position

  constructor(pos: Position) {
    this.pos = pos
  }

  private order(moves: number[], first: number, ply: number) {
    const b = this.pos.board
    const k = this.killers[ply]!
    const rank = (m: number) => {
      if (m === first) return 1e9
      const hit = b[moveTo(m)]!
      if (hit || movePromo(m))
        return 1e7 + VALUE[hit & 7]! * 16 + VALUE[movePromo(m)]! * 16 - VALUE[b[moveFrom(m)]! & 7]!
      if (m === k[0]) return 9e6
      if (m === k[1]) return 8e6
      return this.history[b[moveFrom(m)]! * 128 + moveTo(m)]!
    }
    return moves
      .map((m) => [rank(m), m] as const)
      .sort((x, y) => y[0] - x[0])
      .map((x) => x[1])
  }

  private tick() {
    if ((++this.nodes & 1023) === 0 && performance.now() > this.deadline) throw new Timeout()
  }

  private quiesce(alpha: number, beta: number, ply: number): number {
    this.tick()
    const stand = evaluate(this.pos)
    if (stand >= beta || ply > 60) return stand
    if (stand > alpha) alpha = stand
    let best = stand
    for (const m of this.order(this.pos.moves(true), 0, ply)) {
      const gain = VALUE[this.pos.board[moveTo(m)]! & 7]! + VALUE[movePromo(m)]!
      if (stand + gain + 200 < alpha) continue
      if (!this.pos.make(m)) continue
      const score = -this.quiesce(-beta, -alpha, ply + 1)
      this.pos.undo()
      if (score > best) best = score
      if (score > alpha) alpha = score
      if (alpha >= beta) break
    }
    return best
  }

  private negamax(depth: number, alpha: number, beta: number, ply: number, canNull: boolean): number {
    const p = this.pos
    if (p.half >= 100 || p.repeated()) return 0
    const check = p.inCheck()
    if (check) depth++
    if (depth <= 0 || ply > 60) return this.quiesce(alpha, beta, Math.min(ply, 60))
    this.tick()

    const slot = (p.lo >>> 0) % TT_SIZE
    const hit = this.tt[slot]
    const known = hit && hit.lo === p.lo && hit.hi === p.hi ? hit : undefined
    if (known && known.depth >= depth) {
      let s = known.score
      if (s > MATE - 200) s -= ply
      else if (s < -MATE + 200) s += ply
      if (
        known.bound === 0 ||
        (known.bound === 1 && s >= beta) ||
        (known.bound === 2 && s <= alpha)
      )
        return s
    }

    if (canNull && !check && depth >= 3 && beta < MATE - 200 && this.hasPieces()) {
      p.nullMove()
      const s = -this.negamax(depth - 3, -beta, -beta + 1, ply + 1, false)
      p.undoNull()
      if (s >= beta) return beta
    }

    let best = -Infinity
    let bestMove = 0
    let played = 0
    const start = alpha
    for (const m of this.order(p.moves(), known?.move ?? 0, ply)) {
      const quiet = !p.board[moveTo(m)] && !movePromo(m)
      const piece = p.board[moveFrom(m)]!
      if (!p.make(m)) continue
      played++
      let s: number
      if (played === 1) s = -this.negamax(depth - 1, -beta, -alpha, ply + 1, true)
      else {
        const cut = quiet && !check && depth >= 3 && played > 4 ? (played > 12 ? 2 : 1) : 0
        s = -this.negamax(depth - 1 - cut, -alpha - 1, -alpha, ply + 1, true)
        if (s > alpha && (cut || s < beta))
          s = -this.negamax(depth - 1, -beta, -alpha, ply + 1, true)
      }
      p.undo()
      if (s > best) {
        best = s
        bestMove = m
      }
      if (s > alpha) alpha = s
      if (alpha >= beta) {
        if (quiet) {
          const k = this.killers[ply]!
          if (k[0] !== m) {
            k[1] = k[0]!
            k[0] = m
          }
          this.history[piece * 128 + moveTo(m)]! += depth * depth
        }
        break
      }
    }
    if (!played) return check ? -MATE + ply : 0

    let stored = best
    if (stored > MATE - 200) stored += ply
    else if (stored < -MATE + 200) stored -= ply
    this.tt[slot] = {
      lo: p.lo,
      hi: p.hi,
      depth,
      score: stored,
      bound: best >= beta ? 1 : best <= start ? 2 : 0,
      move: bestMove,
    }
    return best
  }

  private hasPieces() {
    const b = this.pos.board
    for (let sq = 0; sq < 120; sq++) {
      if (sq & 0x88) continue
      const p = b[sq]!
      if (p && (p & 8) === this.pos.turn && (p & 7) > PAWN && (p & 7) < KING) return true
    }
    return false
  }

  /**
   * Iterative deepening. With `exact` every root move gets a true score,
   * which the weaker opponents need in order to pick believable mistakes.
   */
  run(maxDepth: number, ms: number, exact = false): RootMove[] {
    const p = this.pos
    const began = performance.now()
    let list = this.order(p.legalMoves(), 0, 0).map((move) => ({ move, score: -Infinity }))
    const depthOfStack = p.stack.length
    for (let depth = 1; depth <= maxDepth; depth++) {
      // Depth 1 always completes, so there is always a move to play.
      this.deadline = depth === 1 ? Infinity : began + ms
      const next: typeof list = []
      let alpha = -Infinity
      try {
        for (const { move } of list) {
          p.make(move)
          let s: number
          if (exact || alpha === -Infinity) s = -this.negamax(depth - 1, -MATE * 2, MATE * 2, 1, true)
          else {
            s = -this.negamax(depth - 1, -alpha - 1, -alpha, 1, true)
            if (s > alpha) s = -this.negamax(depth - 1, -MATE * 2, -alpha, 1, true)
          }
          p.undo()
          alpha = Math.max(alpha, s)
          next.push({ move, score: s })
        }
      } catch (e) {
        if (!(e instanceof Timeout)) throw e
        while (p.stack.length > depthOfStack) {
          if (p.stack[p.stack.length - 1]!.move) p.undo()
          else p.undoNull()
        }
        // A partial pass is still useful once its first (previous best) move is scored.
        if (!exact && next.length) {
          const top = next.reduce((a, b) => (b.score > a.score ? b : a))
          list = [top, ...list.filter((m) => m.move !== top.move)]
        }
        break
      }
      // Stable sort: moves that failed low keep their earlier order.
      list = next.sort((a, b) => b.score - a.score)
      if (list.length < 2 && !exact) break
      if (Math.abs(list[0]!.score) > MATE - 200 && !exact) break
      if (performance.now() - began > ms * 0.6) break
    }
    return list.map((m) => ({ uci: moveToUci(m.move), score: m.score }))
  }
}

export type Skill = {
  depth: number
  ms: number
  /** Typical misjudgement in centipawns; 0 plays the best move found. */
  noise: number
}

function gaussian() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())
}

export type EngineReply = { uci: string; score: number } | null

/** `moves` are UCI from `startFen`, so repetitions are visible to the search. */
export function think(startFen: string, moves: string[], skill: Skill): EngineReply {
  const pos = new Position(startFen)
  for (const m of moves) if (!pos.playUci(m)) return null
  const roots = new Searcher(pos).run(skill.depth, skill.ms, skill.noise > 0)
  if (!roots.length) return null
  if (!skill.noise) return roots[0]!
  const clamp = (s: number) => Math.max(-3000, Math.min(3000, s))
  const picked = roots
    .map((r) => ({ r, s: clamp(r.score) + gaussian() * skill.noise }))
    .reduce((a, b) => (b.s > a.s ? b : a)).r
  return { uci: picked.uci, score: roots[0]!.score }
}
