var e=`import { useEffect, type CSSProperties } from 'react'
import { Avatar } from '../../../ui/avatars'
import { hush, speak } from '../../party/speak'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { ENTRY, type Public, type ShownJoke } from './engine'
import { Barn, Hen, Mic } from './Hens'

const COATS = ['#fff1cf', '#c96a3a', '#5a4646', '#e9b44c', '#f7d9b8']
const card: CSSProperties = { background: '#fff5dd', color: '#2b170c', borderRadius: 18, boxShadow: '0 12px 24px #0007, inset 0 0 0 5px #e0bd84' }
const big: CSSProperties = { font: '700 64px/1.05 var(--font-display)', color: '#fff1cf', textShadow: '0 5px 0 #3b2115' }

const Paper = ({ j, max, old }: { j: ShownJoke; max: number; old: string | null }) => (
  <div style={{ display: 'grid', gridTemplateRows: old ? '5fr 2fr 6fr' : '5fr 6fr', height: '100%', gap: 8 }}>
    <Fit max={max} style={{ fontWeight: 600 }}>{j.start}</Fit>
    {old && <Fit max={30} style={{ color: '#8a5a2c', textDecoration: 'line-through' }}>{\`\${old}: “\${j.old!.punch}”\`}</Fit>}
    <Fit max={max * 1.1} className={j.punch ? 'pop' : ''} style={{ color: '#b32f1c', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{j.punch ?? '…'}</Fit>
  </div>
)
export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const on = b.turn >= 0 ? b.jokes[b.turn] : undefined
  const name = (id: string) => findPlayer(players, id).name
  const reading = on && !on.live ? (on.punch ?? on.start) : undefined
  useEffect(() => { if (reading) speak(reading, { rate: 0.95, pitch: on!.punch ? 1.150 : 1 }) }, [b.step, reading])
  useEffect(() => hush, [])
  const total = on?.laughs ?? 0
  const writing = b.phase === 'words' || b.phase === 'write'
  const most = b.phase === 'words' ? ENTRY : 3
  const title = b.phase === 'words' ? 'Words, please!' : b.phase === 'write' ? (b.last ? 'Write a better punchline' : 'Write your joke') : b.phase === 'vote' ? 'Which was funnier?' : b.phase === 'result' ? 'The hens have spoken' : ''
  return (
    <Stage label={on ? \`\${name(on.by)} on stage\` : title || 'Crack Up'} style={{ color: '#fff1cf' }}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0, borderRadius: 24 }} aria-hidden="true"><Barn />{on && <g transform="translate(860 760)"><Mic /></g>}</svg>
      {title && <h2 style={{ ...big, position: 'absolute', left: 150, right: 150, top: 78, textAlign: 'center' }}>{title}</h2>}
      {(writing || b.phase === 'vote') && <Seconds clock={clock} style={{ position: 'absolute', right: 26, top: 76, background: '#d9482f', color: '#fff', borderRadius: 50, padding: '14px 24px', font: '700 40px/1 var(--font-display)' }} />}
      {writing && (
        <>
          <p style={{ position: 'absolute', left: 0, right: 0, top: 168, textAlign: 'center', fontSize: 36, fontWeight: 600 }}>{b.phase === 'words' ? 'Tonight’s jokes will be about whatever you type.' : b.last ? 'Take a joke from earlier and finish it properly.' : 'Pick a subject, then find the punchline.'}</p>
          <div style={{ position: 'absolute', left: 60, right: 60, top: 240, height: 500, display: 'grid', gridTemplateColumns: b.order.length > 4 ? '1fr 1fr' : '1fr', gap: 18, alignContent: 'center', justifyItems: 'center' }}>
            {b.order.map((id) => { const n = b.done.includes(id) ? most : (b.steps[id] ?? 0); return <div key={id} style={{ ...card, width: '100%', maxWidth: 620, display: 'flex', alignItems: 'center', gap: 18, padding: '10px 24px' }}><span style={{ width: 82 }}><Avatar avatar={findPlayer(players, id).avatar} colour={findPlayer(players, id).colour} className="w-full" /></span><Fit max={34} style={{ flex: 1, height: 56, justifyItems: 'start', fontWeight: 700 }}>{name(id)}</Fit>
              <svg viewBox="0 0 156 64" width="156" role="img" aria-label={\`\${n} of \${most}\`}>{[0, 1, 2].map((i) => <path key={i} transform={\`translate(\${26 + i * 52} 34)\`} d="M0 -28C14 -28 21 -4 20 8 18 26 8 27 0 27 -8 27 -18 26 -20 8 -21 -4 -14 -28 0 -28Z" fill={i < n ? '#e9b44c' : '#0000'} stroke="#8a5a2c" strokeWidth="4" strokeDasharray={i < n ? undefined : '6 6'} />)}</svg></div> })}
          </div>
        </>
      )}
      {b.phase === 'break' && <div className="pop" style={{ position: 'absolute', left: 60, right: 60, top: 230, textAlign: 'center', display: 'grid', gap: 26 }}><h2 style={{ ...big, fontSize: 120 }}>{b.last ? 'Last round' : \`Round \${b.round}\`}</h2><p style={{ fontSize: 46, fontWeight: 700 }}>{b.last ? 'Old jokes, better punchlines. ' : ''}{b.purse.toLocaleString('en-US')} points for every two jokes.</p></div>}
      {on && (
        <>
          <div key={\`\${b.bout}-\${b.turn}\`} className="rise" style={{ ...card, position: 'absolute', left: 90, right: 90, top: 96, height: 380, padding: '22px 44px' }}><Paper j={on} max={54} old={on.old ? name(on.old.by) : null} /></div>
          <div className="bob" style={{ position: 'absolute', left: 560, top: 520, width: 236 }}><Avatar avatar={findPlayer(players, on.by).avatar} colour={findPlayer(players, on.by).colour} className="w-full" badge={false} /></div>
          <div style={{ position: 'absolute', left: 60, top: 560, width: 440 }}><Tag id={on.by} players={players} size={68} /><p style={{ marginTop: 16, fontSize: 30, fontWeight: 600 }}>{on.live ? 'Live on stage!' : 'Told by the game'}</p></div>
          {total > 0 && <div style={{ position: 'absolute', right: 40, top: 540, width: 400, textAlign: 'center' }}><b key={total} className="pop" style={{ display: 'inline-block', font: \`700 \${Math.min(96, 46 + total * 2)}px/1 var(--font-display)\`, color: '#ffcb5c', textShadow: '0 5px 0 #3b2115' }}>HA{total > 1 ? \` ×\${total}\` : '!'}</b></div>}
        </>
      )}
      {(b.phase === 'vote' || b.phase === 'result') && (
        <div style={{ position: 'absolute', left: 30, right: 30, top: 176, height: 560, display: 'grid', gridTemplateColumns: \`repeat(\${b.jokes.length}, minmax(0, 1fr))\`, gap: 20 }}>
          {b.jokes.map((j) => { const won = b.phase === 'result' && j.votes!.length > 0 && b.jokes.every((x) => x === j || x.votes!.length < j.votes!.length); return (
            <div key={j.by} style={{ display: 'grid', gridTemplateRows: '1fr auto', gap: 14, minHeight: 0 }}>
              <div style={{ ...card, padding: '18px 26px', minHeight: 0, boxShadow: won ? '0 0 0 9px #ffcb5c, 0 14px 26px #0009' : card.boxShadow! }}><Paper j={j} max={b.jokes.length > 2 ? 34 : 42} old={null} /></div>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, height: 66 }}><Tag id={j.by} players={players} size={b.jokes.length > 2 ? 46 : 58} extra={j.votes && <b style={{ color: '#ffcb5c' }}>+{j.gained.toLocaleString('en-US')}</b>} /></div>
            </div>) })}
        </div>
      )}
      {b.phase === 'vote' && <Crowd ids={b.jokes.length > 2 ? b.order : b.order.filter((id) => !b.jokes.some((j) => j.by === id))} done={b.done} players={players} size={84} style={{ position: 'absolute', left: 0, right: 0, top: 812 }} />}
      {b.phase === 'result' && <div style={{ position: 'absolute', left: 30, right: 30, top: 800, display: 'grid', gridTemplateColumns: \`repeat(\${b.jokes.length}, minmax(0, 1fr))\` }}>{b.jokes.map((j) => <Crowd key={j.by} ids={j.votes!} done={j.votes!} players={players} size={b.jokes.length > 2 ? 54 : 74} />)}</div>}
      {(on || writing || b.phase === 'break') && <svg viewBox="0 0 1400 200" style={{ position: 'absolute', left: 0, bottom: 0, width: 1400, height: 200 }} aria-hidden="true">{Array.from({ length: 11 }, (_, i) => <g key={i} transform={\`translate(\${30 + i * 136} \${208 + (i % 2) * 10}) scale(1.250)\`}><g className={total ? 'bob' : ''} style={{ animationDelay: \`\${i * 90}ms\`, animationDuration: '.5s' }}><Hen c={COATS[i % 5]!} flip={i > 6} /></g></g>)}</svg>}
    </Stage>
  )
}
`;export{e as default};