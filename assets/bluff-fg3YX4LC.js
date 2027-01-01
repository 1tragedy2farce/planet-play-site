var e=`import { shuffle, type Rng } from '../../shared/rng'
import { dice, type PartyState } from './engine'
import { same } from './text'

/* Everybody invents an answer, the real one is mixed in, everybody picks. Used by games about bluffing. */
export interface Option {
  text: string
  /** Who wrote it. Empty for the truth and for answers added by the game. */
  by: string[]
  truth: boolean
}
export interface Bluff {
  /** What each player wrote, before the answers are laid out. */
  written: Record<string, string>
  options: Option[]
  picks: Record<string, number>
  /** Option number to the players who liked it. */
  likes: Record<number, string[]>
  /** The options that will be turned over, in order. The truth is last. */
  turns: number[]
  /** How many of \`turns\` have been turned over. */
  shown: number
}
export interface PublicBluff {
  options: { text: string }[]
  /** Everything known about the options turned over so far. */
  open: { option: number; by: string[]; truth: boolean; house: boolean; pickers: string[]; likes: number }[]
}
export const newBluff = (): Bluff => ({ written: {}, options: [], picks: {}, likes: {}, turns: [], shown: 0 })

/** Mixes the truth, everybody's answers and enough extra ones to reach \`least\`. The same answer twice becomes one with two writers. */
export function layOut(b: Bluff, truth: string, extras: readonly string[], least: number, rng: Rng) {
  const options: Option[] = [{ text: truth, by: [], truth: true }]
  for (const [id, text] of Object.entries(b.written)) {
    const twin = options.find((o) => !o.truth && same(o.text, text))
    if (twin) twin.by.push(id)
    else options.push({ text, by: [id], truth: false })
  }
  for (const text of extras) {
    if (options.length >= least) break
    if (!options.some((o) => same(o.text, text))) options.push({ text, by: [], truth: false })
  }
  b.options = shuffle(rng, options)
}
/** Decides the order of the reveal: answers that fooled somebody, least successful first, and then the truth. */
export function planTurns(b: Bluff) {
  const count = (i: number) => Object.values(b.picks).filter((p) => p === i).length
  b.turns = b.options.map((_, i) => i).filter((i) => !b.options[i]!.truth && count(i) > 0).sort((x, y) => count(x) - count(y))
  b.turns.push(b.options.findIndex((o) => o.truth))
  b.shown = 0
}
export const pickers = (b: Bluff, option: number) => Object.keys(b.picks).filter((id) => b.picks[id] === option)
export function showBluff(b: Bluff): PublicBluff {
  return {
    options: b.options.map((o) => ({ text: o.text })),
    open: b.turns.slice(0, b.shown).map((i) => ({ option: i, by: b.options[i]!.by, truth: b.options[i]!.truth, house: !b.options[i]!.truth && !b.options[i]!.by.length, pickers: pickers(b, i), likes: b.likes[i]?.length ?? 0 })),
  }
}
export const ownOption = (b: Bluff, id: string) => b.options.findIndex((o) => o.by.includes(id))
export function checkLike(b: Bluff, id: string, option: number): string | null {
  if (!b.options[option]) return 'That answer is not there.'
  return b.options[option]!.by.includes(id) ? 'You cannot like your own.' : null
}
export function like(b: Bluff, id: string, option: number) {
  const now = (b.likes[option] ??= [])
  if (now.includes(id)) now.splice(now.indexOf(id), 1)
  else now.push(id)
}
/** Adds up likes for the writers of one question. */
export function countLikes(b: Bluff, total: Record<string, number>) {
  for (const [i, who] of Object.entries(b.likes)) for (const id of b.options[Number(i)]!.by) total[id] = (total[id] ?? 0) + who.length
}
export function bestLiked(s: PartyState, total: Record<string, number>): { label: string; value: string }[] {
  const top = Math.max(0, ...s.order.map((id) => total[id] ?? 0))
  return top ? [{ label: 'Most liked', value: s.order.filter((id) => total[id] === top).map((id) => s.names[id]).join(' and ') }] : []
}
export const anyPick = (s: PartyState, options: number[]) => options[Math.floor(dice(s).next() * options.length)]!
`;export{e as default};