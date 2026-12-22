/**
 * Small 0x88 chess position with make/undo and Zobrist keys.
 * Kept free of DOM and library imports so it runs in a worker and in Node.
 *
 * Pieces: 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king; black adds 8.
 * Moves are packed ints: from | to << 7 | promotion << 14 | flag << 17.
 */
export const PAWN = 1
export const KNIGHT = 2
export const BISHOP = 3
export const ROOK = 4
export const QUEEN = 5
export const KING = 6

const EP = 1
const CASTLE = 2
const DOUBLE = 3

const KNIGHT_D = [-33, -31, -18, -14, 14, 18, 31, 33]
const BISHOP_D = [-17, -15, 15, 17]
const ROOK_D = [-16, -1, 1, 16]
const KING_D = [...BISHOP_D, ...ROOK_D]

export const moveFrom = (m: number) => m & 127
export const moveTo = (m: number) => (m >> 7) & 127
export const movePromo = (m: number) => (m >> 14) & 7
const moveFlag = (m: number) => m >> 17
const pack = (from: number, to: number, promo = 0, flag = 0) =>
  from | (to << 7) | (promo << 14) | (flag << 17)

// Two 31-bit lanes keep the key exact inside a double.
let seed = 0x9e3779b9
function rnd() {
  seed ^= seed << 13
  seed ^= seed >>> 17
  seed ^= seed << 5
  return seed >>> 0
}
const Z_LO = new Int32Array(16 * 128)
const Z_HI = new Int32Array(16 * 128)
for (let i = 0; i < Z_LO.length; i++) {
  Z_LO[i] = rnd()
  Z_HI[i] = rnd()
}
const TURN_LO = rnd() | 0
const TURN_HI = rnd() | 0
const CASTLE_LO = Int32Array.from({ length: 16 }, () => rnd())
const CASTLE_HI = Int32Array.from({ length: 16 }, () => rnd())
const EP_LO = Int32Array.from({ length: 128 }, () => rnd())
const EP_HI = Int32Array.from({ length: 128 }, () => rnd())

/** Castling rights that survive a move touching the square. */
const RIGHTS = new Uint8Array(128).fill(15)
RIGHTS[0x00] = 13
RIGHTS[0x07] = 14
RIGHTS[0x04] = 12
RIGHTS[0x70] = 7
RIGHTS[0x77] = 11
RIGHTS[0x74] = 3

const LETTERS = ' pnbrqk'

export function squareName(sq: number) {
  return String.fromCharCode(97 + (sq & 7)) + ((sq >> 4) + 1)
}

export function moveToUci(m: number) {
  const promo = movePromo(m)
  return squareName(moveFrom(m)) + squareName(moveTo(m)) + (promo ? LETTERS[promo] : '')
}

type Undo = {
  move: number
  captured: number
  castling: number
  ep: number
  half: number
  lo: number
  hi: number
}

export class Position {
  board = new Uint8Array(128)
  /** 0 white, 8 black */
  turn = 0
  castling = 0
  ep = -1
  half = 0
  lo = 0
  hi = 0
  kings = [0, 0]
  stack: Undo[] = []

  constructor(fen: string) {
    const [rows, turn, castling, ep, half] = fen.split(' ')
    rows!.split('/').forEach((row, i) => {
      let file = 0
      for (const c of row) {
        if (c >= '1' && c <= '8') {
          file += Number(c)
          continue
        }
        const type = LETTERS.indexOf(c.toLowerCase())
        const color = c === c.toLowerCase() ? 8 : 0
        const sq = (7 - i) * 16 + file++
        this.board[sq] = type | color
        if (type === KING) this.kings[color >> 3] = sq
      }
    })
    this.turn = turn === 'b' ? 8 : 0
    for (const c of castling ?? '') {
      this.castling |= { K: 1, Q: 2, k: 4, q: 8 }[c] ?? 0
    }
    if (ep && ep !== '-') this.ep = (Number(ep[1]) - 1) * 16 + ep.charCodeAt(0) - 97
    this.half = Number(half ?? 0)
    this.rehash()
  }

  private rehash() {
    this.lo = CASTLE_LO[this.castling]!
    this.hi = CASTLE_HI[this.castling]!
    for (let sq = 0; sq < 120; sq++) {
      if (sq & 0x88 || !this.board[sq]) continue
      this.toggle(this.board[sq]!, sq)
    }
    if (this.turn) {
      this.lo ^= TURN_LO
      this.hi ^= TURN_HI
    }
    if (this.ep >= 0) {
      this.lo ^= EP_LO[this.ep]!
      this.hi ^= EP_HI[this.ep]!
    }
  }

  private toggle(piece: number, sq: number) {
    const i = piece * 128 + sq
    this.lo ^= Z_LO[i]!
    this.hi ^= Z_HI[i]!
  }

  attacked(sq: number, by: number) {
    const b = this.board
    const down = by ? 16 : -16
    for (const side of [-1, 1]) {
      const s = sq + down + side
      if (!(s & 0x88) && b[s] === (PAWN | by)) return true
    }
    for (const d of KNIGHT_D) {
      const s = sq + d
      if (!(s & 0x88) && b[s] === (KNIGHT | by)) return true
    }
    for (let i = 0; i < 8; i++) {
      const d = KING_D[i]!
      let s = sq + d
      if (!(s & 0x88) && b[s] === (KING | by)) return true
      while (!(s & 0x88)) {
        const p = b[s]!
        if (p) {
          if ((p & 8) === by) {
            const t = p & 7
            if (t === QUEEN || t === (i < 4 ? BISHOP : ROOK)) return true
          }
          break
        }
        s += d
      }
    }
    return false
  }

  inCheck(color = this.turn) {
    return this.attacked(this.kings[color >> 3]!, color ^ 8)
  }

  /** Pseudo-legal moves; pass `loud` for captures and promotions only. */
  moves(loud = false) {
    const out: number[] = []
    const b = this.board
    const us = this.turn
    for (let from = 0; from < 120; from++) {
      if (from & 0x88) {
        from += 7
        continue
      }
      const piece = b[from]!
      if (!piece || (piece & 8) !== us) continue
      const type = piece & 7
      if (type === PAWN) {
        this.pawnMoves(from, loud, out)
        continue
      }
      const dirs =
        type === KNIGHT ? KNIGHT_D : type === BISHOP ? BISHOP_D : type === ROOK ? ROOK_D : KING_D
      const slides = type >= BISHOP && type <= QUEEN
      for (const d of dirs) {
        let to = from + d
        while (!(to & 0x88)) {
          const hit = b[to]!
          if (hit) {
            if ((hit & 8) !== us) out.push(pack(from, to))
            break
          }
          if (!loud) out.push(pack(from, to))
          if (!slides) break
          to += d
        }
      }
    }
    if (!loud) this.castleMoves(out)
    return out
  }

  private pawnMoves(from: number, loud: boolean, out: number[]) {
    const b = this.board
    const up = this.turn ? -16 : 16
    const last = this.turn ? 0 : 7
    const push = (to: number, flag = 0) => {
      if (to >> 4 === last) for (const p of [QUEEN, KNIGHT, ROOK, BISHOP]) out.push(pack(from, to, p))
      else out.push(pack(from, to, 0, flag))
    }
    const one = from + up
    if (!b[one]) {
      if (!loud || one >> 4 === last) push(one)
      if (!loud && from >> 4 === (this.turn ? 6 : 1) && !b[one + up]) push(one + up, DOUBLE)
    }
    for (const side of [-1, 1]) {
      const to = one + side
      if (to & 0x88) continue
      const hit = b[to]!
      if (hit ? (hit & 8) !== this.turn : false) push(to)
      else if (to === this.ep) push(to, EP)
    }
  }

  private castleMoves(out: number[]) {
    const b = this.board
    const home = this.turn ? 0x74 : 0x04
    const rights = this.turn ? this.castling >> 2 : this.castling & 3
    if (!rights || this.kings[this.turn >> 3] !== home) return
    const foe = this.turn ^ 8
    if (this.attacked(home, foe)) return
    if (rights & 1 && !b[home + 1] && !b[home + 2] && !this.attacked(home + 1, foe))
      out.push(pack(home, home + 2, 0, CASTLE))
    if (rights & 2 && !b[home - 1] && !b[home - 2] && !b[home - 3] && !this.attacked(home - 1, foe))
      out.push(pack(home, home - 2, 0, CASTLE))
  }

  /** Plays a pseudo-legal move. Returns false (and undoes it) if it leaves the king hanging. */
  make(move: number) {
    const b = this.board
    const from = moveFrom(move)
    const to = moveTo(move)
    const flag = moveFlag(move)
    const piece = b[from]!
    const us = this.turn
    const captureSq = flag === EP ? to + (us ? 16 : -16) : to
    const captured = b[captureSq]!
    this.stack.push({
      move,
      captured,
      castling: this.castling,
      ep: this.ep,
      half: this.half,
      lo: this.lo,
      hi: this.hi,
    })

    if (captured) {
      this.toggle(captured, captureSq)
      b[captureSq] = 0
    }
    this.toggle(piece, from)
    b[from] = 0
    const placed = movePromo(move) ? movePromo(move) | us : piece
    b[to] = placed
    this.toggle(placed, to)
    if ((piece & 7) === KING) this.kings[us >> 3] = to
    if (flag === CASTLE) this.slideRook(to, us, false)

    this.lo ^= CASTLE_LO[this.castling]!
    this.hi ^= CASTLE_HI[this.castling]!
    this.castling &= RIGHTS[from]! & RIGHTS[to]!
    this.lo ^= CASTLE_LO[this.castling]!
    this.hi ^= CASTLE_HI[this.castling]!
    if (this.ep >= 0) {
      this.lo ^= EP_LO[this.ep]!
      this.hi ^= EP_HI[this.ep]!
    }
    this.ep = -1
    if (flag === DOUBLE) {
      const behind = (from + to) >> 1
      const foePawn = PAWN | (us ^ 8)
      // Only a capturable en-passant square changes the position.
      if (
        (!((to - 1) & 0x88) && b[to - 1] === foePawn) ||
        (!((to + 1) & 0x88) && b[to + 1] === foePawn)
      ) {
        this.ep = behind
        this.lo ^= EP_LO[behind]!
        this.hi ^= EP_HI[behind]!
      }
    }
    this.half = captured || (piece & 7) === PAWN ? 0 : this.half + 1
    this.turn ^= 8
    this.lo ^= TURN_LO
    this.hi ^= TURN_HI

    if (this.inCheck(us)) {
      this.undo()
      return false
    }
    return true
  }

  private slideRook(kingTo: number, us: number, back: boolean) {
    const short = (kingTo & 7) === 6
    const corner = kingTo + (short ? 1 : -2)
    const inner = kingTo + (short ? -1 : 1)
    const [a, z] = back ? [inner, corner] : [corner, inner]
    const rook = ROOK | us
    this.board[a] = 0
    this.board[z] = rook
    this.toggle(rook, a)
    this.toggle(rook, z)
  }

  undo() {
    const u = this.stack.pop()!
    const b = this.board
    const from = moveFrom(u.move)
    const to = moveTo(u.move)
    const flag = moveFlag(u.move)
    this.turn ^= 8
    const us = this.turn
    const piece = movePromo(u.move) ? PAWN | us : b[to]!
    b[to] = 0
    b[from] = piece
    if (u.captured) b[flag === EP ? to + (us ? 16 : -16) : to] = u.captured
    if ((piece & 7) === KING) this.kings[us >> 3] = from
    if (flag === CASTLE) this.slideRook(to, us, true)
    this.castling = u.castling
    this.ep = u.ep
    this.half = u.half
    this.lo = u.lo
    this.hi = u.hi
  }

  nullMove() {
    this.stack.push({
      move: 0,
      captured: 0,
      castling: this.castling,
      ep: this.ep,
      half: this.half,
      lo: this.lo,
      hi: this.hi,
    })
    if (this.ep >= 0) {
      this.lo ^= EP_LO[this.ep]!
      this.hi ^= EP_HI[this.ep]!
    }
    this.ep = -1
    this.turn ^= 8
    this.lo ^= TURN_LO
    this.hi ^= TURN_HI
  }

  undoNull() {
    const u = this.stack.pop()!
    this.turn ^= 8
    this.ep = u.ep
    this.lo = u.lo
    this.hi = u.hi
  }

  /** Has this exact position already occurred since the last capture or pawn move? */
  repeated() {
    const n = this.stack.length
    for (let i = n - 2; i >= 0 && i >= n - this.half; i -= 2) {
      const u = this.stack[i]!
      if (u.lo === this.lo && u.hi === this.hi) return true
    }
    return false
  }

  legalMoves() {
    return this.moves().filter((m) => {
      if (!this.make(m)) return false
      this.undo()
      return true
    })
  }

  playUci(uci: string) {
    const move = this.legalMoves().find((m) => moveToUci(m) === uci)
    if (move === undefined) return false
    return this.make(move)
  }
}
