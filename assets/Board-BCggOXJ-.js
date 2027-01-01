var e=`import type { CSSProperties } from 'react'
import { Avatar } from '../../../ui/avatars'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { STEPS, type Public } from './engine'
import { Switch } from './Switch'

const paper: CSSProperties = { background: '#f6e8c3', color: '#2a180d', borderRadius: 6, boxShadow: '0 8px 14px #0007', borderLeft: '14px solid #c8963e' }
const title: CSSProperties = { font: '700 66px/1.05 var(--font-display)', color: '#f3dfae', textShadow: '0 5px 0 #0f332d' }
const KIND = { person: 'A person', place: 'A place', thing: 'A thing', story: 'A story' }

/** Points left, as a brass dial. */
const Dial = ({ value, part }: { value: number; part: number }) => (
  <div style={{ position: 'relative', width: 210, height: 210 }} role="img" aria-label={\`\${value} points\`}>
    <svg viewBox="-105 -105 210 210" style={{ position: 'absolute', inset: 0 }}><circle r="102" fill="#1d1008" /><circle r="94" fill="#c8963e" /><circle r="80" fill="#f6e8c3" /><circle r="87" fill="none" stroke={part < 0.3 ? '#e94f37' : '#1f5b52'} strokeWidth="14" pathLength="1" strokeDasharray={\`\${part} 1\`} transform="rotate(-90)" style={{ transition: 'stroke-dasharray 1s linear' }} /></svg>
    <b style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', font: '700 40px/1 var(--font-display)', color: '#2a180d' }}>{value.toLocaleString('en-US')}</b>
  </div>
)
export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const talk = b.caller && b.kind
  const e = b.end
  const recent = b.said.slice(-5)
  const heard = b.guesses.slice(e ? -8 : -10).reverse()
  return (
    <Stage label={e ? \`It was \${e.secret}\` : b.said.at(-1)?.text ?? 'The switchboard'}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0 }} aria-hidden="true">{talk ? <Switch width={1400} rows={1} y={866} lit={3 + b.guesses.length} cords={3} /> : <Switch width={1400} rows={3} y={440} lit={b.done.length * 5 + 3} cords={4 + b.done.length} />}</svg>
      {!talk && (
        <div className="pop" style={{ position: 'absolute', left: 60, right: 60, top: 50, textAlign: 'center' }}>
          <h2 style={title}>{b.phase === 'choose' ? 'Choose your secret' : \`Round \${b.round}\`}</h2>
          <p style={{ fontSize: 42, fontWeight: 700, color: '#f3dfae', marginTop: 16 }}>{b.double ? 'Everything counts double' : 'A person, a place, a thing or a story'}</p>
          {b.phase === 'choose' && <Crowd ids={b.order} done={b.done} players={players} size={112} style={{ marginTop: 46 }} />}
          {b.phase === 'choose' && <Seconds clock={clock} style={{ position: 'absolute', right: 0, top: 0, background: '#160f0a', color: '#e2b259', borderRadius: 50, padding: '12px 26px', font: '700 39px/1 var(--font-display)' }} />}
        </div>
      )}
      {talk && (
        <>
          <div style={{ position: 'absolute', left: 30, top: 20, width: 150 }}><Avatar avatar={findPlayer(players, b.caller!).avatar} colour={findPlayer(players, b.caller!).colour} className="w-full" /></div>
          <div style={{ position: 'absolute', left: 204, top: 24, width: 920, height: 146, display: 'grid', alignContent: 'center', gap: 4 }}><p style={{ fontSize: 36, fontWeight: 700, color: '#f3dfae' }}>{findPlayer(players, b.caller!).name} {e ? 'was thinking of' : 'is thinking of'}</p><Fit key={e?.secret ?? b.kind!} className="pop" max={86} style={{ height: 96, justifyItems: 'start', textAlign: 'left', font: '700 62px/1 var(--font-display)', color: '#fff' }}>{e ? e.secret : \`\${KIND[b.kind!]}…\`}</Fit></div>
          <div style={{ position: 'absolute', right: 24, top: 10 }}><Dial value={b.value} part={b.left / STEPS} /></div>
          <div style={{ position: 'absolute', left: 30, top: 236, width: 800, height: 610, display: 'grid', gridTemplateRows: 'repeat(5, minmax(0, 1fr))', gap: 14 }}>
            {!recent.length && <p style={{ gridRow: '2 / 4', textAlign: 'center', alignSelf: 'center', fontSize: 44, fontWeight: 700, color: '#f3dfae' }}>{e ? 'Not a word was said.' : 'The line crackles…'}</p>}
            {recent.map((x, i) => { const last = i === recent.length - 1; return (
              <div key={b.said.length - recent.length + i} className={last ? 'rise' : ''} style={{ ...paper, borderLeftColor: x.hint ? '#4aa79a' : '#c8963e', padding: '8px 22px', opacity: last || e ? 1 : 0.82, display: 'flex', gap: 14, alignItems: 'center' }}><Fit max={42} style={{ flex: 1, height: '100%', justifyItems: 'start', textAlign: 'left', fontWeight: 700 }}>{x.text}</Fit>{x.hint && <span style={{ width: 64 }}><Avatar avatar={findPlayer(players, x.hint).avatar} colour={findPlayer(players, x.hint).colour} className="w-full" /></span>}</div>) })}
          </div>
          {e ? (
            <div style={{ position: 'absolute', left: 860, right: 30, top: 236, height: 610, display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 22, background: '#160f0ab8', borderRadius: 18, padding: 24 }}>
              <h3 style={{ font: '700 42px/1.1 var(--font-display)', color: e.winner ? '#e2b259' : '#f3dfae', textAlign: 'center' }}>{e.winner ? 'Connected!' : 'The line went dead'}</h3>
              {Object.entries(e.gained).sort((x, y) => y[1] - x[1]).map(([id, n]) => <Tag key={id} id={id} players={players} size={64} extra={<b style={{ color: '#e2b259' }}>+{n.toLocaleString('en-US')}</b>} />)}
            </div>
          ) : (
            <div style={{ position: 'absolute', left: 860, right: 30, top: 236, height: 610, overflow: 'hidden', display: 'grid', alignContent: 'start', gap: 10 }}>
              {heard.map((g, i) => <div key={b.guesses.length - i} className={i ? '' : 'pop'} style={{ height: 52, display: 'flex', alignItems: 'center', gap: 12, background: '#160f0ab8', borderRadius: 26, paddingRight: 20, opacity: 1 - i * 0.05 }}><span style={{ width: 52, flexShrink: 0 }}><Avatar avatar={findPlayer(players, g.by).avatar} colour={findPlayer(players, g.by).colour} className="w-full" badge={false} /></span><span style={{ fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{g.text}</span></div>)}
            </div>
          )}
        </>
      )}
    </Stage>
  )
}
`;export{e as default};