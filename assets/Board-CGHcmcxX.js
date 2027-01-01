var e=`import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { money, PRIZE, type Public } from './engine'
import { COATS, Racer, SILKS } from './Racers'

const card = { background: '#fbf1d6', color: '#1b2b22', boxShadow: '0 10px 18px #0008' }
const KIND = { open: 'Open race', blind: 'Blind race', triple: 'Triple blind' }

/** The card of the day: eight runners, who beat whom. */
function Bracket({ b }: { b: Public }) {
  const at = (n: number | undefined, x: number, y: number, w: number, alive: boolean) => <div key={\`\${x}-\${y}\`} style={{ ...card, position: 'absolute', left: x, top: y, width: w, height: 84, borderRadius: 8, opacity: n === undefined ? 0.28 : alive ? 1 : 0.5, padding: '4px 12px' }}>{n !== undefined && <Fit max={34} style={{ height: '100%', fontWeight: 700 }}>{b.runners[n]!.text}</Fit>}</div>
  const w = b.winners
  return (
    <div style={{ position: 'absolute', left: 0, top: 236, width: 1400, height: 760 }}>
      {Array.from({ length: 8 }, (_, i) => at(i, i < 4 ? 0 : 1010, (i % 4) * 186 + (i % 2 ? -46 : 0) + 24, 390, w.length <= Math.floor(i / 2) || w[Math.floor(i / 2)] === i))}
      {[0, 1, 2, 3].map((i) => at(w[i], i < 2 ? 420 : 700, i % 2 ? 442 : 70, 280, w.length <= 4 + Math.floor(i / 2) || w[4 + Math.floor(i / 2)] === w[i]))}
      {[0, 1].map((i) => at(w[4 + i], 500, 210 + i * 110, 400, true))}
    </div>
  )
}

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const heat = b.heat < 4 ? \`Race \${b.heat + 1}\` : b.heat < 6 ? 'Semi-final' : 'The final'
  const hidden = b.kind !== 'open' && b.title !== b.asked
  const champ = b.phase === 'champion' ? b.runners[b.winners[6]!] : null
  return (
    <Stage label={b.title} style={{ color: '#fff' }}>
      <div style={{ ...card, position: 'absolute', left: 0, right: 0, top: 0, height: 196, borderRadius: 14, border: '7px solid #d8a62b', padding: '10px 170px' }}>
        <span style={{ position: 'absolute', left: 24, top: 16, width: 150, font: '600 24px/1.15 var(--font-display)', color: '#8f2d2a' }}>{KIND[b.kind]}<br />{b.phase !== 'write' && b.phase !== 'champion' && b.phase !== 'title' && heat}</span>
        <Fit key={b.title} max={62} className={b.phase === 'title' ? 'pop' : ''} style={{ height: '100%', fontWeight: 700 }}>{b.title}</Fit>
        <Seconds clock={b.phase === 'write' || b.phase === 'bet' || b.phase === 'vote' ? clock : null} style={{ position: 'absolute', right: 26, top: 48, font: '600 65px/1 var(--font-display)', color: '#1f6b45' }} />
      </div>
      {b.phase === 'write' && <div style={{ position: 'absolute', inset: '230px 0 20px', display: 'grid', justifyItems: 'center', alignContent: 'space-evenly' }}><svg viewBox="-190 -160 400 290" style={{ height: 380 }} aria-hidden="true"><Racer coat={COATS[0]} silk={SILKS[0]} number="?" /></svg><p style={{ fontSize: 48, textAlign: 'center' }}>{b.each === 2 ? 'Enter two answers each.' : 'Enter your answer.'} {b.kind !== 'open' && 'The real question comes later.'}</p><Crowd ids={b.order} done={b.done} players={players} size={104} /></div>}
      {b.phase === 'title' && <>{hidden && b.heat === 0 && <p className="fade" style={{ position: 'absolute', left: 0, right: 0, top: 204, textAlign: 'center', fontSize: 34 }}>You answered: {b.asked}</p>}<Bracket b={b} /></>}
      {b.pair && b.phase !== 'title' && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 220, height: 640, borderRadius: 18, overflow: 'hidden', background: 'linear-gradient(180deg, #8cc3dc 0 9%, #2f7d4c 9% 13%, #b57f4b 13%)' }}>
            <div style={{ position: 'absolute', right: 70, top: 58, bottom: 0, width: 44, background: 'conic-gradient(#fff 25%, #1b2b22 0 50%, #fff 0 75%, #1b2b22 0) 0 0 / 44px 44px' }} />
            {b.pair.map((n, side) => {
              const votes = b.end?.votes[side]!.length ?? 0
              const all = b.end ? b.end.votes[0].length + b.end.votes[1].length : 0
              const won = b.end?.winner === side
              const x = b.end ? (won ? 1040 : 330 + 480 * (all ? votes / all : 0.9)) : 10
              return (
                <div key={side} style={{ position: 'absolute', left: 0, right: 0, top: 78 + side * 282, height: 270, borderTop: '7px solid #fff8e6' }}>
                  <div style={{ position: 'absolute', left: b.end ? 24 : 370, right: b.end ? 160 : 150, top: b.end ? 10 : 22, height: b.end ? 84 : 216, zIndex: 1, transition: 'all .6s', borderRadius: 12, ...card, borderLeft: \`18px solid \${SILKS[side]}\`, padding: '8px 22px' }}><Fit key={String(!!b.end)} max={b.end ? 48 : 86} style={{ height: '100%', fontWeight: 700 }}>{b.runners[n]!.text}</Fit></div>
                  <svg viewBox="-190 -160 400 290" style={{ position: 'absolute', left: x, top: b.end ? 92 : 4, width: b.end ? 236 : 350, transition: 'left 2s cubic-bezier(.3,.1,.3,1)' }} aria-hidden="true"><Racer coat={COATS[side]!} silk={SILKS[side]!} number={side + 1} /></svg>
                  {b.end && <div className="fade" style={{ position: 'absolute', left: 24, bottom: 14, zIndex: 2, display: 'flex', alignItems: 'center', gap: 12, color: '#fff', background: '#081b12c0', borderRadius: 40, padding: '6px 22px', fontWeight: 700 }}>{votes} {votes === 1 ? 'vote' : 'votes'}{votes > 0 && <Crowd ids={b.end.votes[side]!} done={b.end.votes[side]!} players={players} size={44} style={{ gap: 5, transform: 'translateY(6px)' }} />}</div>}
                </div>
              )
            })}
            {b.end?.photo && <div className="pop" style={{ position: 'absolute', left: 420, top: 330, zIndex: 3, rotate: '-5deg', background: '#fff', color: '#1b2b22', padding: '10px 30px', font: '600 45px/1.2 var(--font-display)', boxShadow: '0 8px 16px #0009' }}>Photo finish!</div>}
          </div>
          {b.end ? <div style={{ position: 'absolute', left: 0, right: 0, bottom: 4, height: 128, display: 'flex', flexWrap: 'wrap', gap: '8px 14px', justifyContent: 'center', alignContent: 'center' }}>{b.end.bets[b.end.winner].map((id) => <Tag key={id} id={id} players={players} size={46} extra={<b style={{ color: '#f0c24a' }}>+{money(b.end!.gained[id] ?? 0)}</b>} />)}{b.end.bets[b.end.winner].length === 0 && <p style={{ fontSize: 38 }}>Nobody bet on the winner.</p>}</div>
            : <div style={{ position: 'absolute', left: 0, right: 0, bottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 50 }}><span style={{ font: '600 41px/1 var(--font-display)', color: '#f0c24a' }}>{b.phase === 'bet' ? 'Place your bets' : 'Now vote for the best'}</span><Crowd ids={b.order} done={b.done} players={players} size={b.order.length > 6 ? 58 : 76} style={{ gap: 12 }} /></div>}
        </>
      )}
      {champ && (
        <div style={{ position: 'absolute', inset: '230px 60px 10px', display: 'grid', justifyItems: 'center', alignContent: 'space-evenly' }}>
          <h2 style={{ fontSize: 76, color: '#f0c24a' }}>Champion</h2>
          <div className="land" style={{ ...card, width: 1000, height: 240, borderRadius: 18, border: '9px solid #d8a62b', padding: 20 }}><Fit max={104} style={{ height: '100%', fontWeight: 700 }}>{champ.text}</Fit></div>
          <svg viewBox="-190 -160 400 290" style={{ height: 210 }} aria-hidden="true"><Racer coat={COATS[0]} silk="#d8a62b" number="1" /></svg>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>{champ.by?.length ? champ.by.map((id) => <Tag key={id} id={id} players={players} size={70} extra={<b style={{ color: '#f0c24a' }}>+{money(PRIZE * b.round)}</b>} />) : <span style={{ fontSize: 40 }}>Owned by the stable, so nobody collects.</span>}</div>
        </div>
      )}
      {champ?.by && champ.by.length > 2 && <span className="sr-only">{champ.by.map((id) => findPlayer(players, id).name).join(', ')}</span>}
    </Stage>
  )
}
`;export{e as default};