var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ cherries: z.union([z.literal(10), z.literal(6)]) })
export type Config = z.infer<typeof config>
/** The seven parts of the spinner, clockwise. */
export const SPINNER = ['one', 'two', 'three', 'four', 'bird', 'dog', 'spill'] as const
export type Spin = (typeof SPINNER)[number]
export const PICKS: Partial<Record<Spin, number>> = { one: 1, two: 2, three: 3, four: 4 }
export interface State extends Seats {
  config: Config
  /** For each tree: true where a cherry still hangs. */
  trees: Record<string, boolean[]>
  turn: string
  phase: 'spin' | 'pick' | 'back' | 'done'
  spin: Spin | null
  /** Counts spins, so the same result twice still turns the arrow. */
  spins: number
  /** Cherries still to pick or to put back in this turn. */
  left: number
  spilled: number
  winner: string | null
  last: { playerId: string; spin: Spin; n: number } | null
}
export type Action = { type: 'spin' } | { type: 'pick'; cherry: number } | { type: 'back' }
export interface Public extends PanelInfo { config: Config; trees: State['trees']; turn: string; phase: State['phase']; spin: Spin | null; spins: number; left: number; winner: string | null; last: State['last'] }
/** How many cherries are in a bucket. */
export const bucket = (tree: readonly boolean[]) => tree.filter((c) => !c).length
/** How many go back on the tree for a spin. */
export const goBack = (spin: Spin, inBucket: number) => (spin === 'spill' ? inBucket : Math.min(2, inBucket))
const endTurn = (s: State) => { s.phase = 'spin'; s.left = 0; s.turn = nextAfter(s.order, s.turn) }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'cherry-monday',
  version: '1.0.0',
  title: 'Cherry Monday',
  tagline: 'Spin, pick, and mind the bird. Plays by the rules of Hi Ho! Cherry-O.',
  description: 'A first counting game. Spin the arrow, pick that many cherries from your tree, and fill your bucket before the bird, the dog or a wobbly bucket gets in the way.',
  galaxy: 'The Classics',
  solarSystem: 'First Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [5, 10],
  difficulty: 'easy',
  ageGuidance: '3+',
  mechanics: ['Luck', 'Counting', 'Race'],
  tags: ['kids', 'family', 'quick'],
  components: ['Spinner', '4 trees', '4 buckets', '40 cherries'],
  objective: 'Be the first to pick all the cherries from your tree.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Hi Ho! Cherry-O. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`Be the first to have all \${c.cherries} cherries from your tree in your bucket.\` },
    { title: 'Your turn', body: 'Spin the arrow and do what it shows. Then it is the turn of the player on your left.' },
    { title: 'Cherries', body: 'One, two, three or four cherries: pick that many from your tree.' },
    { title: 'Bird or dog', body: 'Two cherries go from your bucket back on your tree. If you have only one, that one goes back. If you have none, nothing happens.' },
    { title: 'Spilled bucket', body: 'All the cherries in your bucket go back on your tree.' },
    { title: 'Who begins', body: 'Chance decides. At the table it is the youngest.' },
  ],
  defaultConfiguration: { cherries: 10 },
  configurationSchema: config,
  configurationFields: [{ key: 'cherries', type: 'choice', label: 'Cherries on each tree', help: 'Ten is the usual game.', options: [{ value: 10, label: 'Ten' }, { value: 6, label: 'Six, for the youngest' }] }],
  artwork: { skin: 'cherry-monday', planet: 'forest', landscape: 'dunes', primary: '#D92B3A', secondary: '#3E8E5A', accent: '#FFF4DC', sky: '#8CCBE0', ground: '#2F6B45' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    return { ...seats, config, trees: Object.fromEntries(seats.order.map((id) => [id, Array(config.cherries).fill(true)])), turn: seats.order[randomInt(rng, 0, seats.order.length - 1)]!, phase: 'spin', spin: null, spins: 0, left: 0, spilled: 0, winner: null, last: null }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.turn]),
  getLegalActions(s, id) {
    if (s.phase === 'done' || s.turn !== id) return []
    if (s.phase === 'pick') return s.trees[id]!.flatMap((c, cherry) => (c ? [{ type: 'pick', cherry } as const] : []))
    return [{ type: s.phase }]
  },
  validateAction(s, id, action) { return judge(this, s, id, action, (a) => (a.type === 'pick' && s.phase === 'pick' ? 'That cherry is in your bucket already.' : s.phase === 'spin' ? 'Spin the arrow first.' : 'Follow the spinner first.')) },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say = (kind: string, text: string) => events.push({ kind, playerId: id, text })
    const tree = s.trees[id]!, name = s.names[id]!
    if (a.type === 'spin') {
      s.spin = SPINNER[randomInt(rng, 0, SPINNER.length - 1)]!
      s.spins++
      const has = bucket(tree)
      const picks = PICKS[s.spin]
      s.left = picks ? Math.min(picks, tree.length - has) : goBack(s.spin, has)
      s.last = { playerId: id, spin: s.spin, n: s.left }
      if (picks) { say('roll', \`\${name} may pick \${plural(s.left, 'cherry', 'cherries')}\`); s.phase = 'pick' }
      else {
        const who = s.spin === 'bird' ? 'The bird is here' : s.spin === 'dog' ? 'The dog is here' : 'The bucket falls over'
        say(s.left ? 'miss' : 'roll', s.left ? \`\${who}: \${plural(s.left, 'cherry goes', 'cherries go')} back on the tree of \${name}\` : \`\${who}, but the bucket of \${name} is empty\`)
        if (s.left) s.phase = 'back'
        else endTurn(s)
      }
    } else if (a.type === 'pick') {
      tree[a.cherry] = false
      s.left--
      say('move', \`\${name} picks a cherry\`)
      if (bucket(tree) === tree.length) { s.phase = 'done'; s.winner = id; say('win', \`\${name} has a full bucket\`) } else if (!s.left) endTurn(s)
    } else {
      if (s.spin === 'spill') s.spilled++
      let n = s.left
      tree.forEach((c, i) => { if (!c && n > 0) { tree[i] = true; n-- } })
      say('return', \`\${name} puts \${plural(s.left, 'cherry', 'cherries')} back\`)
      endTurn(s)
    }
    return { state: s, events }
  },
  getPublicState: (s): Public => {
    const most = Math.max(...s.order.map((id) => bucket(s.trees[id]!)))
    return { config: s.config, order: s.order, trees: s.trees, turn: s.turn, phase: s.phase, spin: s.spin, spins: s.spins, left: s.left, winner: s.winner, last: s.last, tally: Object.fromEntries(s.order.map((id) => [id, plural(bucket(s.trees[id]!), 'cherry', 'cherries')])), progress: { label: 'Fullest bucket', text: \`\${most} of \${s.config.cherries}\`, value: most / s.config.cherries } }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const has = (id: string) => bucket(s.trees[id]!)
    return {
      outcome: 'win', winnerIds: s.winner ? [s.winner] : s.order, reason: s.winner && has(s.winner) === s.config.cherries ? 'The first full bucket' : 'The others went home',
      ranking: rankBy(s.order, has, (id) => plural(has(id), 'cherry', 'cherries'), s.winner ? [s.winner] : s.order),
      stats: [{ label: 'Spins', value: String(s.spins) }, { label: 'Spilled buckets', value: String(s.spilled) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'done' || !s.order.includes(id)) return { state: s, events: [] }
    if (s.turn === id) endTurn(s)
    s.order = s.order.filter((x) => x !== id)
    delete s.trees[id]
    if (s.last?.playerId === id) s.last = null
    if (s.order.length === 1) { s.phase = 'done'; s.winner = s.order[0]! }
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};