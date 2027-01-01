var e=`import type { CSSProperties } from 'react'
import { Avatar } from '../../../ui/avatars'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { Wall } from './Canyon'
import type { Public } from './engine'

const sign: CSSProperties = { background: '#fff0d2', color: '#3a150d', borderRadius: 14, boxShadow: '0 12px 20px #0007, inset 0 0 0 7px #7a4524, inset 0 0 0 11px #fff0d2' }

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const n = b.now
  const end = b.phase === 'result'
  const voting = b.phase === 'vote' || b.phase === 'waver'
  const [yes, no] = n?.sides ?? [[], []]
  const [pre, post] = n && !b.edge ? n.text.split('____') : ['', '']
  const names = b.edge && n ? [n.text, n.gap] : ['Yes', 'No']
  const title = b.phase === 'break' ? (b.edge ? 'The edge' : \`Round \${b.round}\`) : b.edge ? 'Write the other choice' : 'Finish the offer'
  const verdict = end && (!yes.length || !no.length ? 'Everybody agrees. Nothing!' : yes.length === no.length || Math.abs(yes.length - no.length) === 1 ? 'Split down the middle!' : 'A crack appears')
  return (
    <Stage label={n ? \`\${n.text} \${n.gap}\` : title}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0, borderRadius: 24 }} aria-hidden="true">
        <defs><linearGradient id="gd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f7f86" /><stop offset=".45" stopColor="#f2a65a" /><stop offset="1" stopColor="#ffdf9e" /></linearGradient></defs>
        <rect width="1400" height="1000" fill="url(#gd-sky)" /><circle cx="700" cy="470" r="150" fill="#fff0c4" />
        <path d="M300 640L400 470H520L560 560H640L700 500 780 560H860L900 440H1000L1100 640V1000H300Z" fill="#c98a5a" opacity=".7" /><path d="M420 1000Q640 880 660 740Q700 800 740 740Q760 880 980 1000Z" fill="#2c6e73" />
        <g transform="translate(0 130)"><Wall side={0} lit={end && yes.length > 0} /></g><g transform="translate(700 130)"><Wall side={1} lit={end && no.length > 0} /></g>
        <path d="M470 464Q700 590 930 464M470 492Q700 640 930 492" fill="none" stroke="#4a1a10" strokeWidth="9" />{Array.from({ length: 13 }, (_, i) => { const x = 488 + i * 35.300; const t = (x - 470) / 460; const y = 492 + 4 * 74 * t * (1 - t); return <path key={i} d={\`M\${x} \${y - 36}V\${y}M\${x - 12} \${y + 3}H\${x + 13}\`} stroke="#4a1a10" strokeWidth="9" /> })}
      </svg>
      {(b.phase === 'write' || b.phase === 'break') && (
        <>
          <h2 className="pop" style={{ ...sign, position: 'absolute', left: 170, right: 170, top: 50, padding: '34px 40px', textAlign: 'center', fontSize: 66, lineHeight: 1.05 }}>{title}</h2>
          <p style={{ position: 'absolute', left: 240, right: 240, top: 262, textAlign: 'center', fontSize: 38, fontWeight: 800, color: '#fff', textShadow: '0 3px 8px #000a' }}>{b.phase === 'break' ? \`An even split is worth \${b.worth.toLocaleString('en-US')}\` : b.edge ? 'Make it just as tempting as the first.' : 'Half of the group should say yes, and half no.'}</p>
          {b.phase === 'write' && <Crowd ids={b.order} done={b.done} players={players} size={b.order.length > 6 ? 92 : 108} style={{ position: 'absolute', left: 0, right: 0, bottom: 60 }} />}
        </>
      )}
      {n && (
        <>
          <div key={n.number} className="rise" style={{ ...sign, position: 'absolute', left: 40, right: 40, top: 16, height: 290, padding: '26px 40px' }}>
            {b.edge ? <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}><p style={{ textAlign: 'center', fontSize: 34, fontWeight: 800 }}>Would you rather…</p><div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '1fr 70px 1fr', alignItems: 'center' }}><Fit max={58} style={{ height: '100%', fontWeight: 800 }}>{n.text}</Fit><b style={{ textAlign: 'center', fontSize: 40, color: '#b54424' }}>or</b><Fit max={58} style={{ height: '100%', fontWeight: 800 }}>{n.gap}</Fit></div></div>
              : <Fit max={62} style={{ height: '100%', fontWeight: 800 }}>{\`\${pre}\${n.gap.toUpperCase()}\${post}\`}</Fit>}
          </div>
          {[0, 1].map((side) => (
            <div key={side} style={{ position: 'absolute', top: 500, [side ? 'right' : 'left']: 20, width: 420, height: 470, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
              <div style={{ ...sign, width: '100%', height: 150, padding: '16px 26px', transform: \`rotate(\${side ? 2 : -2}deg)\` }}><Fit max={92} style={{ height: '100%', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{names[side]!}</Fit></div>
              {end && <b className="pop" style={{ font: '700 79px/1 var(--font-display)', color: '#fff0c4', textShadow: '0 6px 0 #4a1a10' }}>{n.sides[side]!.length}</b>}
              {end && <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14 }}>{n.sides[side]!.map((id) => <span key={id} className="pop" style={{ width: 84, position: 'relative' }}><Avatar avatar={findPlayer(players, id).avatar} colour={findPlayer(players, id).colour} className="w-full" />{n.wavered.includes(id) && <span style={{ position: 'absolute', right: -10, top: -14, fontSize: 40, fontWeight: 900, color: '#ffd98a', textShadow: '0 2px 4px #000' }}>?</span>}</span>)}</div>}
            </div>
          ))}
          <Seconds clock={voting ? clock : null} style={{ position: 'absolute', left: 640, top: 336, width: 120, height: 120, borderRadius: '50%', display: 'grid', placeItems: 'center', background: b.phase === 'waver' ? '#b3271c' : '#4a1a10', color: '#ffd98a', font: '700 42px/1 var(--font-display)' }} />
          {voting && <div style={{ position: 'absolute', left: 450, right: 450, top: 660, display: 'grid', gap: 26, justifyItems: 'center' }}>{b.phase === 'waver' && <p className="shake" style={{ background: '#b3271c', color: '#fff', borderRadius: 12, padding: '10px 22px', fontSize: 36, fontWeight: 900, textAlign: 'center' }}>You are wavering!</p>}<div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16 }}>{b.order.map((id) => <Crowd key={id} ids={[id]} done={b.done} players={players} size={84} />)}</div></div>}
          {end && (
            <div className="pop" style={{ position: 'absolute', left: 440, right: 440, top: 640, display: 'grid', gap: 18, justifyItems: 'center', textAlign: 'center' }}>
              <p style={{ font: '700 33px/1.1 var(--font-display)', color: '#fff', textShadow: '0 4px 8px #000c, 0 0 20px #000a' }}>{verdict}</p>
              {n.by && <Tag id={n.by} players={players} size={60} extra={<b style={{ color: '#ffd98a' }}>+{n.points.toLocaleString('en-US')}</b>} />}
              {n.target && n.hunch !== null && <p style={{ background: '#28100be0', color: '#ffe9cf', borderRadius: 12, padding: '10px 20px', fontSize: 28, fontWeight: 700 }}>{n.sides[n.hunch].includes(n.target) ? \`Knew what \${findPlayer(players, n.target).name} would choose\` : \`Got \${findPlayer(players, n.target).name} wrong\`}</p>}
            </div>
          )}
        </>
      )}
    </Stage>
  )
}
`;export{e as default};