var e=`import { Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { GODS } from './gods'
import { Building, corner, GLAZE, H, Halo, Sign, SLIP, stand, Terrace, TERRA, W, Worker } from './pieces'

/** The terrace from above and a little from the front, so that every level can be counted. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id)
  const name = (id: string) => player(id).name
  const side = (team: number) => b.order.filter((id) => b.team[id] === team)
  const over = b.phase === 'done'
  const l = b.last
  const DO: Record<Public['phase'], string> = { offer: \`\${name(b.turn)} offers God Powers\`, choose: \`\${name(b.turn)} chooses a God Power\`, starter: \`\${name(b.turn)} names the Start Player\`, place: \`\${name(b.turn)} places a Worker\`, play: \`\${name(b.turn)} \${b.now.stage === 'move' ? 'moves' : b.now.stage === 'build' ? 'builds' : 'may go on'}\`, done: b.winner === null ? 'It is over' : \`\${side(b.winner).map(name).join(' and ')} \${side(b.winner).length > 1 ? 'win' : 'wins'}\` }
  const t = l && b.towers[l.to]!
  const what = !l || b.phase === 'place' ? 'Move up to level 3 to win' : l.type === 'move' ? \`\${name(l.playerId)} moved to \${t!.level ? \`level \${t!.level}\` : 'the ground'}\` : l.type === 'build' ? \`\${name(l.playerId)} built \${t!.dome ? 'a dome' : \`level \${t!.level}\`}\` : l.type === 'force' ? \`\${name(l.playerId)} moved another Worker\` : l.type === 'raze' ? \`\${name(l.playerId)} took a block away\` : 'Move up to level 3 to win'
  const gods = Object.keys(b.gods).length > 0 || b.phase === 'offer' || b.phase === 'choose'
  const gap = gods ? 186 : 100, small = b.order.length === 4
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${b.workers.filter((w) => w.at >= 0).map((w) => \`\${side(w.team).map(name).join(' and ')} on \${b.towers[w.at]!.level ? \`level \${b.towers[w.at]!.level}\` : 'the ground'}\`).join('. ')}. \${DO[b.phase]}\`}>
      <g transform="translate(52 128)">
        <Terrace>
          {b.towers.map((q, c) => { const { x, y } = corner(c); const now = l && l.to === c && (l.type === 'build' || l.type === 'raze'); return <g key={c} transform={\`translate(\${x} \${y})\`}><g key={now ? l.n : 0} className={now ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Building t={q} /></g></g> })}
          {l && l.type === 'move' && l.from !== undefined && !over && <Halo c={l.from} t={b.towers[l.from]!} />}
          {l && l.type === 'build' && !over && !b.towers[l.to]!.dome && <Halo c={l.to} t={b.towers[l.to]!} />}
          {b.workers.map((w, i) => { if (w.at < 0) return null; const at = stand(w.at, b.towers[w.at]!), mine = b.phase === 'play' && w.team === b.team[b.turn]; return <Glide key={i} {...at}>{((mine && (b.now.worker === null || b.now.worker === i)) || (over && w.team === b.winner)) && <ellipse className="glow" cy="2" rx="46" ry="19" fill="none" stroke="#fff" strokeWidth="7" />}<Worker who={side(w.team).map(player)} /></Glide> })}
        </Terrace>
        {(b.phase === 'offer' || b.phase === 'choose') && <g>
          <rect x="-8" y="-8" width={5 * W + 16} height={5 * H + 12} fill={GLAZE} opacity=".72" />
          {b.offer.map((g, i) => <g key={g} transform={\`translate(20 \${18 + i * 178})\`}><rect width={5 * W - 40} height="164" rx="10" fill={SLIP} stroke={GLAZE} strokeWidth="5" /><g transform="translate(86 82) scale(1.7)"><Sign god={g} /></g><text x="176" y="50" fontWeight="600" fontSize="24" fill={TERRA} style={{ fontFamily: 'var(--font-display)' }}>{GODS[g].name}</text><Say x={176} y={58} w={5 * W - 236} h={100} size={27} colour={GLAZE} weight={600} align="left">{GODS[g].power}</Say></g>)}
          {!b.offer.length && <text x={2.5 * W} y={2.5 * H} textAnchor="middle" fontSize="34" fontWeight="700" fill={SLIP}>{\`Which \${b.need} gods will watch?\`}</text>}
        </g>}
      </g>
      <Say x={948} y={14} w={440} h={116} size={42} colour="#fff" font="var(--font-display)" weight={600}>{DO[b.phase]}</Say>
      <Say x={948} y={132} w={440} h={64} size={27} colour={SLIP} weight={600}>{over ? '' : what}</Say>
      {b.order.map((id, i) => {
        const god = b.gods[id], out = b.out.includes(id)
        return (
          <g key={id} transform={\`translate(948 \${(gods ? 238 : 270) + i * gap})\`} opacity={out ? 0.5 : 1}>
            <g transform="translate(220 32)"><Plate p={player(id)} w={434} h={64} active={!over && id === b.turn} fill="#1f1a17ee" ink="#fff" round={8} accent="#FFD88A" value={out ? 'Out' : small ? \`Side \${b.team[id]! + 1}\` : undefined} /></g>
            {god && <><g transform="translate(40 116) scale(1.02)"><Sign god={god} /></g><Say x={84} y={70} w={356} h={112} size={GODS[god].power.length > 90 ? 21.5 : 23.5} colour="#fff" weight={500} align="left"><span><b style={{ color: '#FFD88A' }}>{GODS[god].name}.</b> {GODS[god].power}</span></Say></>}
          </g>
        )
      })}
    </svg>
  )
}
`;export{e as default};