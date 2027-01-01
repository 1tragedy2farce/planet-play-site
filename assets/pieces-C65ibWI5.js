var e=`import { value, type Premium } from './layout'

/* The slab, the gems and the tiles, drawn in squares of 60 with the middle at 0,0. */
export const TILE = { face: '#efe6d6', edge: '#a8977c', ink: '#1d1a17' }
export const GEMS: Record<Premium, { base: string; light: string; dark: string; ink: string }> = {
  '2L': { base: '#8fd3e8', light: '#d3f2fa', dark: '#4d9db6', ink: '#0c2a33' },
  '3L': { base: '#2b57b8', light: '#6f97ea', dark: '#17337a', ink: '#ffffff' },
  '2W': { base: '#f0a5bb', light: '#fcd8e1', dark: '#c06b86', ink: '#3b0f1e' },
  '3W': { base: '#b3202f', light: '#ea6470', dark: '#6d0d18', ink: '#ffffff' },
}
const EIGHT = '-10,-25 10,-25 25,-10 25,10 10,25 -10,25 -25,10 -25,-10'

/** Letter gems are smooth and round. Word gems have eight cut sides. */
export function Gem({ kind, label = false, star = false }: { kind: Premium; label?: boolean; star?: boolean }) {
  const g = GEMS[kind]
  return (
    <g>
      {kind.endsWith('L') ? <><circle r="25" fill={g.dark} /><circle r="22.500" fill={g.base} /><path d="M-15 -8 A17 17 0 0 1 8 -15 A22 22 0 0 0 -15 -8Z" fill={g.light} /></>
        : <><polygon points={EIGHT} fill={g.dark} /><polygon points="-10,-25 10,-25 7,-17 -7,-17" fill={g.light} /><polygon points="-25,-10 -10,-25 -7,-17 -17,-7" fill={g.light} opacity=".75" /><polygon points="10,-25 25,-10 17,-7 7,-17" fill={g.base} opacity=".8" /><polygon points="-25,10 -25,-10 -17,-7 -17,7" fill={g.base} opacity=".8" /><polygon points="-7,-17 7,-17 17,-7 17,7 7,17 -7,17 -17,7 -17,-7" fill={g.base} /></>}
      {star ? <path d="M0 -14 4 -4 14 0 4 4 0 14 -4 4 -14 0 -4 -4Z" fill={g.ink} />
        : label && <text y="8.500" textAnchor="middle" fontSize="24" fontWeight="800" letterSpacing="-1" fill={g.ink} style={{ fontFamily: 'var(--font-body)' }}>{kind}</text>}
    </g>
  )
}

/** A letter tile. Lower case is a blank standing in for that letter, and '_' is a blank still on the rack. */
export function Stone({ tile, ring }: { tile: string; ring?: string }) {
  const blank = tile === '_' || tile !== tile.toUpperCase()
  const v = value(tile)
  return (
    <g>
      <rect x="-27" y="-25" width="54" height="54" rx="7" fill={TILE.edge} /><rect x="-27" y="-28" width="54" height="54" rx="7" fill={TILE.face} />
      <path d="M-27 -8 L-6 -28 H6 L-27 4Z M14 26 L27 13 V19 Q27 26 20 26Z" fill="#fff" opacity=".45" />
      {tile !== '_' && <text x={v ? -4 : 0} y="12" textAnchor="middle" fontSize="33" fontWeight="600" fill={blank ? '#a23b2c' : TILE.ink} style={{ fontFamily: 'var(--font-display)' }}>{tile.toUpperCase()}</text>}
      {v > 0 && <text x="24" y="22" textAnchor="end" fontSize={v > 9 ? 16 : 18} fontWeight="800" letterSpacing="-.500" fill={TILE.ink} style={{ fontFamily: 'var(--font-body)' }}>{v}</text>}
      {ring && <rect x="-26" y="-27" width="52" height="54" rx="7" fill="none" stroke={ring} strokeWidth="4" />}
    </g>
  )
}
`;export{e as default};