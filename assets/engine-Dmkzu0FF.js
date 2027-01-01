var e=`import { z } from 'zod'
import { no, ok, type ConfigField, type GameDefinition, type GameEvent, type GameResult, type RankedPlayer } from '../../shared/game'
import { seededRng, type Rng } from '../../shared/rng'

/* ------------------------------------------------------------------ */
/* Party games: everybody writes, draws or votes on their own phone at  */
/* the same moment. A game is a set of phases. A phase waits for some   */
/* players, or shows something for a while, and then names the next one.*/
/* See docs/PARTY-GAMES.md.                                            */
/* ------------------------------------------------------------------ */

export const PACES = { quick: 0.6, normal: 1, relaxed: 1.75, off: null } as const
export type Pace = keyof typeof PACES
export const paceSchema = z.enum(['quick', 'normal', 'relaxed', 'off'])
export const paceField: ConfigField = {
  key: 'pace', type: 'choice', label: 'Timers', help: 'How long everybody has to write, draw and vote. With no timers the game waits for everyone.',
  options: [{ value: 'quick', label: 'Quick' }, { value: 'normal', label: 'Normal' }, { value: 'relaxed', label: 'Relaxed' }, { value: 'off', label: 'No timers' }],
}

export interface PartyState<C = any, P extends string = string> {
  config: C
  /** Players still in the game, in seating order. */
  order: string[]
  /** Everybody who ever played, including people who left. */
  names: Record<string, string>
  scores: Record<string, number>
  phase: P
  /** Goes up with every phase, so timers and animations know that something new began. */
  step: number
  /** Players who have finished their part of this phase. */
  done: string[]
  /** Secret. Feeds \`dice\`. */
  seed: number
  /** Why the game ended, or null while it runs. */
  over: string | null
}

export type Say = (kind: string, text: string, playerId?: string) => void

export interface Phase<S, A> {
  /** Time on the clock. A phase that waits for nobody always lasts this long. Null means no limit. */
  ms: number | null | ((s: S) => number | null)
  /** Who has something to do. Leave out for phases that only show something. */
  who?(s: S): string[]
  legal?(s: S, id: string): A[]
  /** Judges an action that already has the right shape. Returns a reason to refuse it. */
  check?(s: S, id: string, action: A): string | null
  /** Changes \`s\`. Returns true when this player still has more to do in this phase. */
  take?(s: S, id: string, action: A, say: Say): boolean | void
  /** Action types that any player may send at any time in this phase, such as liking an answer. */
  free?: string[]
  /** Everybody is done or the time is up: change \`s\` and go to another phase. */
  next(s: S, say: Say): void
}

type Info = Pick<GameDefinition, 'id' | 'version' | 'title' | 'tagline' | 'description' | 'solarSystem' | 'minPlayers' | 'maxPlayers' | 'estimatedDuration' | 'difficulty' | 'ageGuidance' | 'mechanics' | 'tags' | 'components' | 'objective' | 'credits' | 'artwork'>

export interface PartyGame<C extends { pace: Pace }, S extends PartyState<C>, A extends { type: string }> extends Info {
  config: z.ZodType<C>
  defaults: C
  fields: ConfigField[]
  action: z.ZodType<A>
  rules: GameDefinition<S, A, C>['rules']
  /** Adds the game's own state and names the first phase. */
  begin(base: PartyState<C>, rng: Rng): S
  phases: Record<S['phase'], Phase<S, A>>
  /** What the whole room may see. \`order\`, \`scores\`, \`phase\`, \`step\` and \`done\` are added. */
  show(s: S): object
  /** What only this player may see. */
  mine(s: S, id: string): unknown
  /** A believable move for previews and tests. */
  suggest?(s: S, id: string, rng: Rng): A | null
  /** Tidies up after somebody left. They are already out of \`order\`. */
  left?(s: S, id: string): void
  result?(s: S): GameResult
  unit?(n: number): string
}

export interface PartyPublic<P extends string = string> {
  progress?: { label: string; text: string; value: number }
  order: string[]
  scores: Record<string, number>
  phase: P
  step: number
  done: string[]
}

/** The state's own source of chance, for steps that the platform gives none to. */
export function dice(s: { seed: number }): Rng {
  return { next() { const r = seededRng(s.seed); const v = r.next(); s.seed = Math.floor(r.next() * 4294967296); return v } }
}
export function goto<S extends PartyState>(s: S, phase: S['phase']) { s.phase = phase; s.step++; s.done = [] }
export function finish(s: PartyState, reason: string) { s.over = reason; s.done = [] }
/** Adds points, unless that player has left. */
export function award(s: PartyState, id: string, points: number) { if (id in s.scores) s.scores[id]! += points }

/** Ranks by score. Players level at the top share the win. */
export function ranking(s: PartyState, detail = (n: number) => \`\${n.toLocaleString('en-US')} points\`): GameResult {
  const ranked: RankedPlayer[] = s.order
    .map((playerId) => ({ playerId, score: s.scores[playerId]!, detail: detail(s.scores[playerId]!), rank: 1 + s.order.filter((o) => s.scores[o]! > s.scores[playerId]!).length }))
    .sort((a, b) => a.rank - b.rank)
  return { outcome: ranked.length ? 'win' : 'draw', winnerIds: ranked.filter((r) => r.rank === 1).map((r) => r.playerId), reason: s.over ?? '', ranking: ranked, stats: [] }
}

export function partyGame<C extends { pace: Pace }, S extends PartyState<C>, A extends { type: string }>(g: PartyGame<C, S, A>): GameDefinition<S, A, C> {
  const phaseOf = (s: S): Phase<S, A> => g.phases[s.phase as S['phase']]
  const cast = (s: S) => (s.over ? [] : (phaseOf(s).who?.(s) ?? []).filter((id) => s.order.includes(id)))
  const waiting = (s: S) => cast(s).filter((id) => !s.done.includes(id))
  /** Moves on for as long as a phase that should wait for somebody has nobody left to wait for. */
  const settle = (s: S, say: Say) => {
    for (let i = 0; i < 500 && !s.over && phaseOf(s).who && !waiting(s).length; i++) phaseOf(s).next(s, say)
  }
  const change = (prev: S, by: (s: S, say: Say) => void) => {
    const state = structuredClone(prev)
    const events: GameEvent[] = []
    by(state, (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) }))
    return { state, events }
  }
  const time = (s: S): number | null => {
    const p = phaseOf(s)
    const ms = typeof p.ms === 'function' ? p.ms(s) : p.ms
    if (ms === null || !p.who) return ms
    const pace = PACES[s.config.pace]
    return pace === null ? null : ms * pace
  }
  return {
    id: g.id, version: g.version, title: g.title, tagline: g.tagline, description: g.description, galaxy: 'The Party', solarSystem: g.solarSystem, parentGameId: null,
    minPlayers: g.minPlayers, maxPlayers: g.maxPlayers, engineLimits: { min: g.minPlayers, max: g.maxPlayers },
    estimatedDuration: g.estimatedDuration, difficulty: g.difficulty, ageGuidance: g.ageGuidance, mechanics: g.mechanics, tags: g.tags, components: g.components,
    objective: g.objective, credits: g.credits, artwork: g.artwork, rules: g.rules, simultaneous: true,
    defaultConfiguration: g.defaults, configurationSchema: g.config, configurationFields: g.fields,

    createInitialState({ players, config, rng }) {
      const base: PartyState<C> = {
        config, order: players.map((p) => p.id), names: Object.fromEntries(players.map((p) => [p.id, p.name])), scores: Object.fromEntries(players.map((p) => [p.id, 0])),
        phase: '', step: 1, done: [], seed: Math.floor(rng.next() * 4294967296), over: null,
      }
      return g.begin(base, dice(base))
    },
    getActivePlayers: waiting,
    getLegalActions: (s, id) => (waiting(s).includes(id) ? (phaseOf(s).legal?.(s, id) ?? []) : []),
    suggestAction: async (s, id, rng) => (waiting(s).includes(id) ? (g.suggest?.(s, id, rng) ?? null) : null),
    validateAction(s, id, raw) {
      if (s.over) return no('This game is over.')
      if (!s.order.includes(id)) return no('You are not playing in this game.')
      const a = g.action.safeParse(raw)
      if (!a.success) return no('That does not work here.')
      const p = phaseOf(s)
      if (!p.free?.includes(a.data.type) && !waiting(s).includes(id)) return no(cast(s).includes(id) ? 'You have already done that.' : 'That moment has passed.')
      const reason = p.check?.(s, id, a.data)
      return reason ? no(reason) : ok
    },
    applyAction: (prev, id, raw, rng) =>
      change(prev, (s, say) => {
        s.seed = (s.seed ^ Math.floor(rng.next() * 4294967296)) >>> 0
        const p = phaseOf(s)
        const a = g.action.parse(raw)
        const more = p.take?.(s, id, a, say)
        if (p.free?.includes(a.type)) return
        if (!more && !s.done.includes(id)) s.done.push(id)
        settle(s, say)
      }),
    getPublicState: (s) => ({ ...g.show(s), order: s.order, scores: s.scores, phase: s.phase, step: s.step, done: s.done, ...(g.unit ? { tally: Object.fromEntries(s.order.map((id) => [id, g.unit!(s.scores[id]!)])) } : {}) }),
    getPlayerState: (s, id) => g.mine(s, id),
    getGameResult: (s) => (s.over ? (g.result ?? ranking)(s) : null),
    serializeState: (s) => JSON.stringify(s),
    restoreState: (d) => JSON.parse(d) as S,
    removePlayer: (prev, id) =>
      change(prev, (s, say) => {
        if (!s.order.includes(id) || s.over) return
        s.order = s.order.filter((x) => x !== id)
        s.done = s.done.filter((x) => x !== id)
        delete s.scores[id]
        say('left', \`\${s.names[id]} left the game\`, id)
        if (s.order.length < Math.max(2, g.minPlayers)) return finish(s, 'Not enough players were left to carry on')
        g.left?.(s, id)
        settle(s, say)
      }),
    getTimedStep(s) {
      if (s.over) return null
      const ms = time(s)
      return ms === null ? null : { afterMs: ms, key: \`\${s.step}\` }
    },
    applyTimedStep: (prev) => change(prev, (s, say) => { if (s.over) return; phaseOf(s).next(s, say); settle(s, say) }),
  }
}
/** What a game's \`show\` returns: its public state without the parts that are added for it. */
export type Shown<P> = Omit<P, 'order' | 'scores' | 'phase' | 'step' | 'done'>
`;export{e as default};