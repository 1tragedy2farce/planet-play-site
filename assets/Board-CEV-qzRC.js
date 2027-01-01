var e=`import type { CSSProperties } from 'react'
import { useCountdown } from '../../party/clock'
import { Crowd, Fit, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { SMASHES, TEAMS, type Jar, type Public } from './engine'
import { JarArt, Pantry, Pig, Plank } from './Pantry'

const dark: CSSProperties = { background: '#12312ae8', color: '#fff8ee', borderRadius: 16 }
const TINT = ['#ffb35c', '#8fd0ff']
const Pot = ({ jar, w, ghost = false }: { jar: Jar; w: number; ghost?: boolean }) => (
  <div style={{ position: 'relative', width: w, height: w * 0.75, opacity: ghost ? 0.35 : 1 }}>
    <svg viewBox="0 0 240 180" style={{ width: '100%', height: '100%' }} aria-hidden="true"><JarArt k={jar.k} /></svg>
    <div style={{ position: 'absolute', left: '7%', right: '7%', top: jar.value ? '27%' : '38%', height: jar.value ? '62%' : '46%', background: '#fffaf0', color: '#22332f', borderRadius: 8, padding: '2px 8px', display: 'grid', gridTemplateRows: jar.value ? '1.9fr 1fr' : '1fr' }}><Fit max={34} min={22} style={{ fontWeight: 700 }}>{ghost ? '?' : jar.text}</Fit>{jar.value && <Fit max={26} min={20} style={{ fontWeight: 600, color: '#a5372e' }}>{jar.value}</Fit>}</div>
  </div>
)
export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const t = useCountdown(clock)
  const end = b.phase === 'check'
  const W = 246
  const all = [...b.shelf]
  const ghost = b.falling && b.aim >= 0
  if (ghost) all.splice(b.aim, 0, b.falling!)
  const spot = (i: number): [number, number] => [32 + (i % 5) * 268, i < 5 ? 438 : 686]
  const [x, y] = b.falling ? (b.aim < 0 ? [1120, 700] : spot(b.aim)) : [0, 0]
  const fall = t ? 1 - t.part : 0
  const team = b.endless ? b.order : b.order.filter((id) => b.side[id] === b.turn)
  return (
    <Stage label={b.ask} style={{ color: '#12312a' }}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0, borderRadius: 24 }} aria-hidden="true"><Pantry><Plank x={16} y={622} w={1368} />{(all.length > 5 || end) && <Plank x={16} y={870} w={1368} />}</Pantry></svg>
      <div style={{ ...dark, position: 'absolute', left: 16, right: b.endless ? 300 : 430, top: 14, height: 112, padding: '8px 26px' }}><Fit max={52} style={{ height: '100%', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{b.ask}</Fit></div>
      <div style={{ ...dark, position: 'absolute', right: 16, width: b.endless ? 270 : 400, top: 14, height: 112, display: 'flex', justifyContent: 'space-evenly', alignItems: 'center', textAlign: 'center' }}>
        {b.endless ? <div><b style={{ font: '700 46px/1 var(--font-display)', color: '#ffd877' }}>{b.scores[b.order[0]!]?.toLocaleString('en-US')}</b><p style={{ fontSize: 24, fontWeight: 600 }}>points</p></div>
          : TEAMS.map((name, i) => <div key={name} style={{ opacity: i === b.turn ? 1 : 0.6 }}><b style={{ font: '700 42px/1 var(--font-display)', color: TINT[i] }}>{b.points[i as 0 | 1].toLocaleString('en-US')}</b><p style={{ fontSize: 26, fontWeight: 700 }}>{name}</p></div>)}
      </div>
      {b.phase !== 'ready' && <><b style={{ position: 'absolute', left: 30, top: 380, fontSize: 34 }}>{b.from}</b><b style={{ position: 'absolute', right: 30, top: all.length > 5 || end ? 636 : 380, fontSize: 34, background: '#c8e7dacc', borderRadius: 8, padding: '0 8px' }}>{b.to}</b></>}
      {b.phase === 'ready' && (
        <div className="pop" style={{ position: 'absolute', left: 120, right: 120, top: 156, height: 250, display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 16 }}>
          {!b.endless && <b style={{ font: '700 56px/1 var(--font-display)' }}>The {TEAMS[b.turn]}</b>}<p style={{ fontSize: 42, fontWeight: 700 }}>{b.from} on the left, {b.to.toLowerCase()} on the right</p>
          <Crowd ids={team} done={b.done} players={players} size={84} style={{ marginTop: 8 }} />
        </div>
      )}
      {all.map((j, i) => { const [l, top] = spot(i); const g = !!ghost && i === b.aim; return <div key={j.k} style={{ position: 'absolute', left: l, top, transition: 'left .25s, top .25s' }}><Pot jar={j} w={W} ghost={g} />{j.points !== null && <b className="pop" style={{ position: 'absolute', right: -8, top: -6, background: j.points ? '#1f6b4a' : '#8a2c25', color: '#fff', borderRadius: 30, padding: '4px 14px', fontSize: 28 }}>+{j.points}</b>}</div> })}
      {b.falling && <div style={{ position: 'absolute', left: x, top: 138 + fall * (y - 190 - 138), transition: 'left .25s, top .3s linear', filter: 'drop-shadow(0 12px 10px #0005)', zIndex: 2 }}><div style={{ transform: \`rotate(\${Math.sin(fall * 14) * 5}deg)\` }}><Pot jar={b.falling} w={W} /></div></div>}
      {b.by && b.falling && <div style={{ position: 'absolute', left: 16, bottom: 14, zIndex: 3 }}><Tag id={b.by} players={players} size={56} extra={<span style={{ color: '#ffd877' }}>catches</span>} /></div>}
      {b.config.strays && !end && <svg viewBox="-130 -120 260 250" style={{ position: 'absolute', right: 30, bottom: -4, width: 170, transition: 'transform .2s', transform: b.falling && b.aim < 0 ? 'scale(1.250) translateY(-16px)' : undefined, zIndex: 3 }} role="img" aria-label="The pig"><Pig open={!!b.falling && b.aim < 0} /></svg>}
      {!end && b.phase !== 'ready' && <p style={{ position: 'absolute', left: b.endless ? 400 : 560, width: b.endless ? 460 : 560, bottom: 22, textAlign: 'center', fontSize: 30, fontWeight: 700, color: '#3a2412' }}>{b.left ? \`\${b.left} still to come\` : 'That was the last one'}</p>}
      {b.endless && <div style={{ position: 'absolute', right: 230, bottom: 16, display: 'flex', gap: 6 }} role="img" aria-label={\`\${b.smashed} of \${SMASHES} jars broken\`}>{Array.from({ length: SMASHES }, (_, i) => <svg key={i} viewBox="0 0 60 50" width="50"><path d="M4 46L12 24 20 36 28 12 38 34 46 22 56 46Z" fill={i < b.smashed ? '#d9534a' : '#0002'} stroke="#3a2412" strokeWidth="3" /></svg>)}</div>}
      {b.phase === 'landed' && b.last && <div className="pop" style={{ ...dark, position: 'absolute', left: 330, right: 330, top: 200, height: 130, padding: 16, background: b.last.good ? '#1f6b4ae8' : '#8a2c25e8' }}><Fit max={56} style={{ height: '100%', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{b.last.good ? 'Just right!' : \`Smash! Not there.\`}</Fit></div>}
      {end && (
        <div className="rise" style={{ ...dark, position: 'absolute', left: 16, right: 16, top: 144, height: 222, padding: '16px 30px', display: 'grid', gridTemplateRows: '70px 1fr', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, font: '700 46px/1 var(--font-display)', color: '#ffd877' }}>{b.perfect ? 'A perfect shelf!' : 'The right order was'}{b.gained > 0 && <span>+{b.gained.toLocaleString('en-US')}</span>}</div>
          <Fit max={34} style={{ fontWeight: 600 }}>{b.right.join('  ›  ')}</Fit>
        </div>
      )}
      {end && b.bin.length > 0 && <div style={{ position: 'absolute', left: 16, bottom: 14, display: 'flex', gap: 14, alignItems: 'center', fontSize: 28, fontWeight: 700, color: '#3a2412' }}>The pig had: {b.bin.map((j) => \`\${j.text} \${j.points ? \`+\${j.points}\` : '(it belonged!)'}\`).join(', ')}</div>}
      {b.by && <span className="sr-only">{findPlayer(players, b.by).name} catches {b.falling?.text}</span>}
    </Stage>
  )
}
`;export{e as default};