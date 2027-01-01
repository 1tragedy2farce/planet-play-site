var e=`import { z } from 'zod'

/** Text somebody typed: one line, no hidden characters, not too long. */
export const line = (max: number) =>
  z.string().max(max * 4)
    .transform((s) => s.replace(/[\\u0000-\\u001f\\u007f-\\u009f\\u2028\\u2029]/g, ' ').replace(/[\\u200b-\\u200f\\u202a-\\u202e\\u2060-\\u2069\\ufeff]/g, '').replace(/\\s+/g, ' ').trim())
    .pipe(z.string().min(1).max(max))

const SMALL = /^(a|an|the|some|to|of|his|her|their|its|my|your|and)$/
/** The same words however they were typed: no capitals, accents, punctuation or little words. */
export function plain(s: string): string {
  const words = s.normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim().split(' ')
  const kept = words.filter((w) => !SMALL.test(w))
  return (kept.length ? kept : words).join(' ')
}
/** True when two answers would count as the same one, allowing for a typing slip in longer words. */
export function same(a: string, b: string): boolean {
  const [x, y] = [plain(a), plain(b)]
  if (!x || !y) return a.trim() === b.trim()
  if (x === y || x.replaceAll(' ', '') === y.replaceAll(' ', '')) return true
  // Numbers one digit apart are different answers.
  if (/\\d/.test(x + y) || Math.min(x.length, y.length) < 5) return false
  return distance(x, y) <= (Math.min(x.length, y.length) > 9 ? 2 : 1)
}
function distance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 9
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]!
}
/** Takes \`n\` items off a shuffled pile, starting over when it runs out. */
export const take = <T>(pile: readonly T[], from: number, n: number): T[] => Array.from({ length: n }, (_, i) => pile[(from + i) % pile.length]!)
`;export{e as default};