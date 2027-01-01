var e=`import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { CLOTHS, type Public } from './engine'
import { Shirt, Tee } from './Tee'

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const busy = b.phase === 'draw' || b.phase === 'slogans' || b.phase === 'make'
  const level = b.taps ? b.taps[0] === b.taps[1] : b.votes?.[0].length === b.votes?.[1].length
  const title = b.phase === 'tap' ? 'The final: tap, tap, tap!' : b.phase === 'draw' ? 'Draw for the shirts' : b.phase === 'slogans' ? 'Write slogans, lots of them' : b.phase === 'make' ? 'Make your shirt' : b.phase === 'champion' ? \`Round \${b.round} champion\` : b.phase === 'result' ? (level ? (b.round === 3 ? 'A tie: both win!' : 'A tie: the older shirt stays') : 'And the winner is…') : b.round === 3 ? 'The final' : 'Which shirt wins?'
  const by = (id: string | null) => (id ? findPlayer(players, id).name : 'the print shop')
  return (
    <Stage label={title} style={{ color: '#fff' }}>
      <h2 style={{ position: 'absolute', left: 130, right: 130, top: 22, textAlign: 'center', fontSize: 68, lineHeight: 1, color: '#ffc914', textShadow: '0 6px 0 #0009' }}>{title}</h2>
      <Seconds clock={busy || b.phase === 'duel' || b.phase === 'tap' ? clock : null} style={{ position: 'absolute', right: 0, top: 0, minWidth: 106, height: 96, padding: '10px 12px 0', textAlign: 'center', borderRadius: 14, background: '#e4572e', font: '600 49px/1.1 var(--font-display)', boxShadow: '0 8px 0 #8a2b12' }} />
      {busy && (
        <>
          {/* the drying line */}
          <svg viewBox="0 0 1400 520" style={{ position: 'absolute', left: 0, top: 130, width: 1400, height: 520 }} aria-hidden="true">
            <path d="M0 40Q700 130 1400 40" fill="none" stroke="#d9c7a0" strokeWidth="8" />
            {CLOTHS.slice(0, 5).map((_, i) => { const x = 20 + i * 275; const y = 40 + 45 * (1 - ((x + 130 - 700) / 700) ** 2); return <g key={i} transform={\`translate(\${x} \${y}) rotate(\${[-2, 1.5, -1, 2, -1.5][i]} 130 0) scale(.66)\`}><Tee cloth={[4, 2, 0, 3, 5][i]!} /><rect x="60" y="22" width="16" height="48" rx="5" fill="#c08a4a" transform="rotate(14 60 40)" /><rect x="322" y="18" width="16" height="48" rx="5" fill="#c08a4a" transform="rotate(-14 330 40)" /></g> })}
          </svg>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 40, display: 'flex', flexWrap: 'wrap', gap: '16px 22px', justifyContent: 'center' }}>
            {b.order.map((id) => <Tag key={id} id={id} players={players} size={72} style={{ opacity: b.done.includes(id) ? 1 : 0.72 }} extra={<b style={{ color: b.done.includes(id) ? '#60e6b0' : '#ffc914' }}>{b.phase === 'draw' ? \`\${b.drawn[id] ?? 0} of \${b.config.drawings}\` : b.phase === 'slogans' ? \`\${b.drawn[id] ?? 0}\` : b.done.includes(id) ? '✓' : '…'}</b>} />)}
          </div>
        </>
      )}
      {b.pair && (
        <>
          <div style={{ position: 'absolute', left: 640, top: 420, zIndex: 2, width: 120, height: 120, borderRadius: '50%', background: '#e4572e', display: 'grid', placeItems: 'center', font: '600 43px/1 var(--font-display)', paddingTop: 10, boxShadow: '0 8px 0 #8a2b12' }}>VS</div>
          {b.pair.map((t, side) => {
            const won = b.winner === side
            const lost = b.winner !== null && !won
            return (
              <div key={\`\${side}-\${t.text}-\${b.left}\`} className="rise" style={{ position: 'absolute', top: 112, [side ? 'right' : 'left']: 20, width: 640, display: 'grid', justifyItems: 'center' }}>
                <div className={lost ? 'shake' : ''} style={{ transition: 'all .4s', opacity: lost ? 0.5 : 1, transform: won ? 'scale(1.03)' : undefined, filter: won ? 'drop-shadow(0 0 26px #ffc914)' : undefined }}><Shirt shirt={t} w={630} /></div>
                {b.votes ? <div className="fade" style={{ display: 'grid', justifyItems: 'center', gap: 8 }}><div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><span style={{ font: '600 45px/1 var(--font-display)', paddingTop: 10, color: '#ffc914' }}>{b.taps ? b.taps[side] : b.votes[side]!.length}</span><Crowd ids={b.votes[side]!} done={b.votes[side]!} players={players} size={50} style={{ gap: 6 }} /></div><span style={{ fontSize: 26, textAlign: 'center' }}><b>Shirt by {by(t.by)}.</b> Drawing by {by(t.artist)}, words by {by(t.writer)}</span></div>
                  : b.taps ? <div style={{ width: 560, height: 54, borderRadius: 27, background: '#0008', overflow: 'hidden', position: 'relative' }}><div style={{ height: '100%', borderRadius: 27, background: '#ffc914', transition: 'width .35s', width: \`\${(100 * b.taps[side]!) / Math.max(40, b.taps[0] + b.taps[1])}%\` }} /><b style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 36, textShadow: '0 2px 4px #000' }}>{b.taps[side]}</b></div>
                  : t.wins > 0 && <span style={{ fontSize: 30, fontWeight: 700, color: '#ffe48a' }}>{t.wins} {t.wins === 1 ? 'win' : 'wins'} in a row</span>}
              </div>
            )
          })}
          {b.phase === 'duel' && <Crowd ids={b.order} done={b.done} players={players} size={76} style={{ position: 'absolute', left: 0, right: 0, bottom: 22 }} />}
        </>
      )}
      {b.champion && (
        <div style={{ position: 'absolute', inset: '110px 0 0', display: 'grid', justifyItems: 'center', alignContent: 'start' }}>
          <svg viewBox="-100 -100 200 200" style={{ position: 'absolute', top: 0, width: 900, height: 780, opacity: 0.35 }} aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <path key={i} transform={\`rotate(\${i * 22.5})\`} d="M0 0L-8 -100H8Z" fill="#ffc914" />)}</svg>
          <div className="land"><Shirt shirt={b.champion} w={700} /></div><Tag id={b.champion.by!} players={players} size={76} />
        </div>
      )}
      {!b.pair && !b.champion && b.phase !== 'draw' && !busy && <Fit max={60}>The press is cooling down</Fit>}
    </Stage>
  )
}
`;export{e as default};