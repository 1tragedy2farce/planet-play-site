var e=`/* The chessboard and how the pieces move. Squares run from 0 (a1) to 63 (h8). White is upper case, Black lower case. */
export type Side = 0 | 1
export type Kind = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
export interface Position {
  /** 64 characters, a space for an empty square. */
  board: string
  turn: Side
  /** The castlings still allowed, any of KQkq. */
  castle: string
  /** The square a pawn has just passed over, or null. */
  passing: number | null
}
export interface Move { from: number; to: number; promote?: Kind }

export const START: Position = { board: \`RNBQKBNR\${'P'.repeat(8)}\${' '.repeat(32)}\${'p'.repeat(8)}rnbqkbnr\`, turn: 0, castle: 'KQkq', passing: null }
export const fileOf = (q: number) => q % 8
export const rankOf = (q: number) => q >> 3
export const squareName = (q: number) => \`\${'abcdefgh'[q % 8]}\${(q >> 3) + 1}\`
export const sideOf = (c: string): Side | null => (c === ' ' ? null : c < 'a' ? 0 : 1)
export const kindOf = (c: string) => c.toLowerCase() as Kind
export const NAME: Record<Kind, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

const DIAGONAL = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const
const STRAIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const
const LEAPS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] as const
const step = (q: number, dx: number, dy: number) => { const x = (q % 8) + dx, y = (q >> 3) + dy; return x < 0 || y < 0 || x > 7 || y > 7 ? -1 : y * 8 + x }
const as = (kind: string, side: Side) => (side ? kind : kind.toUpperCase())

/** Whether any piece of \`by\` attacks a square, pinned or not. */
export function attacked(board: string, q: number, by: Side): boolean {
  const is = (t: number, kinds: string) => t >= 0 && sideOf(board[t]!) === by && kinds.includes(kindOf(board[t]!))
  const back = by ? 1 : -1
  if (is(step(q, 1, back), 'p') || is(step(q, -1, back), 'p')) return true
  if (LEAPS.some(([x, y]) => is(step(q, x, y), 'n'))) return true
  for (const [ways, kinds] of [[DIAGONAL, 'bq'], [STRAIGHT, 'rq']] as const) for (const [x, y] of ways) {
    let t = step(q, x, y)
    if (is(t, 'k')) return true
    while (t >= 0 && board[t] === ' ') t = step(t, x, y)
    if (is(t, kinds)) return true
  }
  return false
}
export const inCheck = (p: Position, side: Side = p.turn) => attacked(p.board, p.board.indexOf(as('k', side)), (1 - side) as Side)

/** The position after a move. The move is taken to be legal. */
export function play(p: Position, m: Move): Position {
  const b = [...p.board]
  const c = b[m.from]!
  const kind = kindOf(c)
  if (kind === 'p' && m.to === p.passing) b[m.to + (p.turn ? 8 : -8)] = ' '
  if (kind === 'k' && Math.abs(m.to - m.from) === 2) { const right = m.to > m.from; const corner = m.from + (right ? 3 : -4); b[(m.from + m.to) / 2] = b[corner]!; b[corner] = ' ' }
  b[m.to] = m.promote ? as(m.promote, p.turn) : c
  b[m.from] = ' '
  const gone: Record<number, string> = { 0: 'Q', 4: 'KQ', 7: 'K', 56: 'q', 60: 'kq', 63: 'k' }
  const lost = (gone[m.from] ?? '') + (gone[m.to] ?? '')
  return { board: b.join(''), turn: (1 - p.turn) as Side, castle: [...p.castle].filter((x) => !lost.includes(x)).join(''), passing: kind === 'p' && Math.abs(m.to - m.from) === 16 ? (m.from + m.to) / 2 : null }
}

export function legalMoves(p: Position): Move[] {
  const { board, turn } = p
  const foe = (1 - turn) as Side
  const out: Move[] = []
  for (let q = 0; q < 64; q++) {
    const c = board[q]!
    if (sideOf(c) !== turn) continue
    const kind = kindOf(c)
    const free = (t: number) => t >= 0 && sideOf(board[t]!) !== turn
    if (kind === 'p') {
      const up = turn ? -1 : 1
      const to: number[] = []
      const one = step(q, 0, up)
      if (one >= 0 && board[one] === ' ') { to.push(one); const two = step(one, 0, up); if (rankOf(q) === (turn ? 6 : 1) && board[two] === ' ') to.push(two) }
      for (const x of [-1, 1]) { const t = step(q, x, up); if (t >= 0 && (sideOf(board[t]!) === foe || t === p.passing)) to.push(t) }
      for (const t of to) if (rankOf(t) === (turn ? 0 : 7)) for (const promote of ['q', 'r', 'b', 'n'] as const) out.push({ from: q, to: t, promote }); else out.push({ from: q, to: t })
    } else if (kind === 'n' || kind === 'k') {
      for (const [x, y] of kind === 'n' ? LEAPS : [...DIAGONAL, ...STRAIGHT]) { const t = step(q, x, y); if (free(t)) out.push({ from: q, to: t }) }
      if (kind === 'k') for (const [right, letter] of [[true, turn ? 'k' : 'K'], [false, turn ? 'q' : 'Q']] as const) {
        if (!p.castle.includes(letter)) continue
        const way = right ? 1 : -1
        const between = right ? [1, 2] : [-1, -2, -3]
        if (between.every((d) => board[q + d] === ' ') && [0, way, 2 * way].every((d) => !attacked(board, q + d, foe))) out.push({ from: q, to: q + 2 * way })
      }
    } else for (const [x, y] of kind === 'b' ? DIAGONAL : kind === 'r' ? STRAIGHT : [...DIAGONAL, ...STRAIGHT]) {
      for (let t = step(q, x, y); free(t); t = step(t, x, y)) { out.push({ from: q, to: t }); if (board[t] !== ' ') break }
    }
  }
  return out.filter((m) => !inCheck(play(p, m), turn))
}

/** The same position for the draw by repetition: same pieces, same player to move, same possible moves. */
export const keyOf = (p: Position) => \`\${p.board}\${p.turn}\${p.castle}\${p.passing !== null && legalMoves(p).some((m) => m.to === p.passing && kindOf(p.board[m.from]!) === 'p') ? p.passing : ''}\`

/** Nobody can ever give checkmate: bare kings, one knight or bishop, or only bishops on squares of one colour. */
export function dead(board: string): boolean {
  const rest = [...board].flatMap((c, q) => (c === ' ' || kindOf(c) === 'k' ? [] : [{ kind: kindOf(c), shade: ((q % 8) + (q >> 3)) % 2 }]))
  return rest.length === 0 || (rest.length === 1 && 'nb'.includes(rest[0]!.kind)) || rest.every((r) => r.kind === 'b' && r.shade === rest[0]!.shade)
}

/** The usual short notation, such as Nbxd7+ or e8=Q#. */
export function notation(p: Position, m: Move): string {
  const kind = kindOf(p.board[m.from]!)
  const after = play(p, m)
  const end = inCheck(after) ? (legalMoves(after).length ? '+' : '#') : ''
  if (kind === 'k' && Math.abs(m.to - m.from) === 2) return (m.to > m.from ? '0-0' : '0-0-0') + end
  const takes = p.board[m.to] !== ' ' || (kind === 'p' && m.to === p.passing) ? 'x' : ''
  if (kind === 'p') return \`\${takes ? 'abcdefgh'[fileOf(m.from)] : ''}\${takes}\${squareName(m.to)}\${m.promote ? \`=\${m.promote.toUpperCase()}\` : ''}\${end}\`
  const twins = legalMoves(p).filter((o) => o.to === m.to && o.from !== m.from && p.board[o.from] === p.board[m.from])
  const own = !twins.length ? '' : twins.every((o) => fileOf(o.from) !== fileOf(m.from)) ? squareName(m.from)[0] : twins.every((o) => rankOf(o.from) !== rankOf(m.from)) ? squareName(m.from)[1] : squareName(m.from)
  return \`\${kind.toUpperCase()}\${own}\${takes}\${squareName(m.to)}\${end}\`
}
`;export{e as default};