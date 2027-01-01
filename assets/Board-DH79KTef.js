var e=`import type { CSSProperties } from 'react'
import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { Fit, Seconds, Stage } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { Bill, Duck, Pond, Reeds } from './Duck'
import { TASKS_EACH, type Public } from './engine'
import { NAMES } from './tasks'

const plank: CSSProperties = { background: 'repeating-linear-gradient(2deg, #0000 0 26px, #0000000d 26px 29px), #f3dfb0', color: '#2a1c12', borderRadius: 16, boxShadow: 'inset 0 0 0 7px #8a5a2c, 0 14px 24px #0006', fontFamily: 'var(--font-display)', fontWeight: 700 }

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const r = b.reveal
  const info = NAMES[b.game]
  const n = b.order.length
  const typed = b.game === 'type' && !!b.text
  const sign = b.phase === 'brief' ? info.title : b.phase === 'read' ? 'Read your phone' : b.phase === 'type' ? 'Answer on your phone' : b.phase === 'act' ? info.now : null
  const under = b.phase === 'brief' ? info.how : b.phase === 'read' ? 'Straight faces, please. Nobody moves yet.' : b.phase === 'act' ? 'Hold it! Look around.' : b.phase === 'type' ? 'One of you has a different question.' : ''
  const got = (id: string) => Object.entries(b.votes ?? {}).filter(([, v]) => v === id).map(([v]) => v)
  const size = n > 4 ? 0.92 : 1.05
  return (
    <Stage label={b.text ?? sign ?? 'The pond'}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0, borderRadius: 24 }} aria-hidden="true"><Pond /><Reeds x={60} y={640} s={0.9} /><Reeds x={1330} y={650} s={1.050} /></svg>
      {b.phase === 'count' && <div key={b.count} className="pop" style={{ position: 'absolute', left: 0, right: 0, top: 20, textAlign: 'center', font: '700 317px/1 var(--font-display)', color: '#d8492f', textShadow: '0 10px 0 #fff8e6, 0 20px 30px #0005' }}>{b.count}</div>}
      {sign && <div className="pop" style={{ ...plank, position: 'absolute', left: 140, right: 140, top: 60, height: 340, padding: '40px 50px', display: 'flex', flexDirection: 'column', gap: 12 }}><Fit max={b.phase === 'act' ? 140 : 110} style={{ flex: 1.300, color: b.phase === 'act' ? '#d8492f' : undefined }}>{sign}</Fit><Fit max={44} style={{ flex: 1, fontFamily: 'var(--font-body)', fontWeight: 700 }}>{under}</Fit></div>}
      {b.text && (
        <div style={{ ...plank, position: 'absolute', left: 60, right: b.phase === 'vote' ? 190 : 60, top: 30, height: typed ? 150 : 210, padding: '18px 40px' }}><Fit max={76} style={{ height: '100%' }}>{b.text}</Fit></div>
      )}
      {b.phase === 'verdict' && <p className="pop" style={{ position: 'absolute', left: 60, right: 60, top: typed ? 196 : 262, textAlign: 'center', font: '700 42px/1.1 var(--font-display)', color: '#2a1c12' }}>The odd duck is still among you</p>}
      {r && <div className="pop" style={{ position: 'absolute', left: 60, right: 60, top: b.text ? (typed ? 192 : 254) : 90, textAlign: 'center' }}><p style={{ font: '700 45px/1.1 var(--font-display)', color: r.how === 'caught' ? '#1c4d3f' : '#a52c15' }}>{r.how === 'caught' ? 'Caught!' : r.how === 'escaped' ? 'Got away with it!' : 'The odd duck has flown'}</p>{r.other && <p style={{ fontSize: 34, fontWeight: 700, color: '#2a1c12', marginTop: 6 }}>The odd duck was asked: {r.other}</p>}</div>}
      <Seconds clock={b.phase === 'count' || b.phase === 'act' || r || b.phase === 'verdict' ? null : clock} style={{ position: 'absolute', right: 36, top: b.text ? 60 : 24, width: 126, height: 126, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#d8492f', color: '#fff8e6', font: '700 43px/1 var(--font-display)', boxShadow: '0 0 0 7px #fff8e6, 0 10px 18px #0006' }} />
      <div style={{ position: 'absolute', left: 30, right: 30, top: 0, height: 1000, display: 'grid', gridTemplateColumns: \`repeat(\${n}, minmax(0, 1fr))\` }}>
        {b.order.map((id, i) => {
          const p = findPlayer(players, id)
          const ready = b.done.includes(id) && !b.votes
          const odd = r?.odd === id
          const votes = got(id)
          return (
            <div key={id} style={{ position: 'relative', }} aria-label={\`\${p.name}\${ready ? ', done' : ''}\${odd ? ', the odd duck' : ''}\`}>
              {typed && <div style={{ position: 'absolute', left: 6, right: 6, top: r || b.phase === 'verdict' ? 304 : 230, height: 180, background: '#fff8e6', color: '#2a1c12', borderRadius: 16, padding: 14, boxShadow: '0 8px 14px #0005' }}><Fit max={40} style={{ height: '100%', fontWeight: 800 }}>{b.answers[id] ?? '…'}</Fit></div>}
              <div className="planet-bob" style={{ position: 'absolute', left: '50%', top: 470 + (i % 2) * 40, width: 260 * size, marginLeft: -130 * size, animationDelay: \`\${-i * 1.300}s\`, opacity: r && !odd ? 0.6 : 1 }}>
                <svg viewBox="-140 -250 280 270" width="100%" style={{ overflow: 'visible' }} aria-hidden="true"><Duck colour={colourOf(p.colour).hex} odd={odd} /><g transform="translate(106 -146)"><Bill /></g></svg>
                <span style={{ position: 'absolute', left: '56%', top: '15%', width: '35%' }}><Avatar avatar={p.avatar} colour={p.colour} className="w-full" badge={false} /></span>
                {ready && <span className="pop" style={{ position: 'absolute', left: '14%', top: '34%', width: 58, height: 58, borderRadius: '50%', background: '#60e6b0', color: '#06281b', display: 'grid', placeItems: 'center', fontSize: 38, fontWeight: 900 }}>✓</span>}
              </div>
              <div style={{ position: 'absolute', left: 4, right: 4, top: 752 + (i % 2) * 40, textAlign: 'center', fontSize: n > 5 ? 25 : 32, fontWeight: 800, color: '#fff8e6', textShadow: '0 2px 6px #0a2228', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
              {votes.length > 0 && <div style={{ position: 'absolute', left: 4, right: 4, top: 800 + (i % 2) * 40, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>{votes.map((v) => <span key={v} className="pop" style={{ width: 56 }}><Avatar avatar={findPlayer(players, v).avatar} colour={findPlayer(players, v).colour} className="w-full" /></span>)}</div>}
              {r && r.gained[id] ? <b className="pop" style={{ position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', font: '700 33px/1 var(--font-display)', color: '#ffd98a', textShadow: '0 3px 8px #0a2228' }}>+{r.gained[id]!.toLocaleString('en-US')}</b> : null}
            </div>
          )
        })}
      </div>
      {(b.phase === 'verdict' || b.phase === 'read') && <p style={{ position: 'absolute', left: 0, right: 0, bottom: 20, textAlign: 'center', fontSize: 34, fontWeight: 800, color: '#fff8e6', textShadow: '0 2px 6px #0a2228' }}>{b.phase === 'read' ? \`Task \${b.task} of \${TASKS_EACH}\` : \`\${TASKS_EACH - b.task} more \${TASKS_EACH - b.task === 1 ? 'chance' : 'chances'}\`}</p>}
    </Stage>
  )
}
`;export{e as default};