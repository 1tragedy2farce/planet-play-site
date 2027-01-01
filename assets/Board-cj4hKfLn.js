var e=`import type { CSSProperties } from 'react'
import { Avatar } from '../../../ui/avatars'
import { Sketch } from '../../party/Sketch'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { PENS, type Public } from './engine'
import { COATS, GOLD, Guest, Hall } from './Manor'

const heavy: CSSProperties = { fontFamily: 'var(--font-display)', fontWeight: 700 }
const paper: CSSProperties = { background: '#f8f0dc', color: '#1c1504', boxShadow: '0 8px 20px #0008' }
const DRAWING = ['Draw your first weapon', 'Draw your second weapon']

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const title = { draw: DRAWING[b.sheet]!, invite: 'Who is coming to the party?', dark: 'Lights out!', morning: 'The morning after', choose: 'Which case shall we solve?', accuse: 'Who did it?', host: 'Who invited the victim?', verdict: 'The verdict', freeze: 'Cold cases', cold: 'Who did it? Quick!', archive: 'Everything comes out' }[b.phase]
  const waits = !['morning', 'verdict', 'freeze', 'archive'].includes(b.phase)
  const wallOn = ['accuse', 'host', 'verdict', 'cold'].includes(b.phase)
  const cols = b.wall.length > 6 ? 4 : b.wall.length > 4 ? 3 : 2
  const size = cols === 4 ? 190 : 232
  const scene = b.on[0]
  const v = b.verdict
  const many = b.archive.length
  const acols = many > 8 ? 6 : Math.max(3, Math.min(4, many))
  const small = many > 12 ? 110 : many > 8 ? 190 : many > 4 ? 220 : 300
  return (
    <Stage label={title} style={{ color: '#f4ead2' }}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0, borderRadius: 24 }} aria-hidden="true"><Hall />{b.phase === 'dark' && <rect width="1400" height="1000" fill="#050b0a" opacity=".62" />}</svg>
      <Fit max={66} style={{ position: 'absolute', left: 200, right: 200, top: 34, height: 84, ...heavy, color: GOLD }}>{title}</Fit>
      <Seconds clock={waits ? clock : null} style={{ position: 'absolute', right: 74, top: 46, background: GOLD, color: '#1c1504', borderRadius: 50, padding: '14px 24px', font: '700 42px/1 var(--font-display)' }} />
      {(b.phase === 'draw' || b.phase === 'invite') && <>
        <svg viewBox="0 0 1400 560" style={{ position: 'absolute', left: 0, top: 150, width: 1400, height: 560 }} aria-hidden="true">{b.order.map((id, i) => <g key={id} transform={\`translate(\${700 + (i - (b.order.length - 1) / 2) * 155} \${390 + (i % 2) * 40}) scale(1.500)\`}><Guest kind={i} coat={COATS[i]!} /></g>)}</svg>
        <Fit max={42} style={{ position: 'absolute', left: 150, right: 150, top: 150, height: 110, fontWeight: 700 }}>{b.phase === 'draw' ? 'Hide the letter you were given in the lines. One drawing hangs in the gallery, the other is left at the scene.' : 'Make up a name for your guest. Do not tell anybody who it is.'}</Fit>
      </>}
      {(b.phase === 'dark' || b.phase === 'morning') && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: b.phase === 'dark' ? 170 : 130, display: 'grid', gridTemplateColumns: \`repeat(\${b.phase === 'morning' ? b.guests.length : Math.ceil(b.guests.length / 2)}, 1fr)\`, gap: 14, justifyItems: 'center' }}>
          {b.guests.map((g, i) => <div key={i} style={{ width: '100%', textAlign: 'center' }}><svg viewBox="-90 -115 180 185" style={{ height: b.phase === 'dark' ? 210 : 130, margin: '0 auto', display: 'block' }} aria-hidden="true"><Guest kind={i} dead={g.dead} coat={COATS[i]!} /></svg><Fit max={b.phase === 'dark' ? 36 : 28} style={{ height: b.phase === 'dark' ? 84 : 96, fontWeight: 700, ...(g.dead && b.phase === 'dark' ? { color: '#e2707e', textDecoration: 'line-through' } : {}) }}>{g.name}</Fit></div>)}
        </div>
      )}
      {b.phase === 'dark' && <Fit max={40} style={{ position: 'absolute', left: 100, right: 100, top: 790, height: 60, fontWeight: 700, color: GOLD }}>Tap a guest on your phone before somebody else does</Fit>}
      {b.phase === 'morning' && <div style={{ position: 'absolute', left: 60, right: 60, top: 400, bottom: 40, display: 'flex', flexWrap: 'wrap', gap: '14px 26px', justifyContent: 'center', alignContent: 'center' }}><div style={{ width: '100%', textAlign: 'center', fontWeight: 700, color: GOLD, fontSize: 34 }}>The gallery: everybody’s other weapon</div>{b.wall.map((w) => <div key={w.by} style={{ ...paper, padding: 8, width: b.wall.length > 6 ? 216 : b.wall.length > 4 ? 226 : 270 }}><Sketch drawing={w.drawing} pens={PENS} /><div style={{ textAlign: 'center' }}><Tag id={w.by} players={players} size={36} style={{ maxWidth: '100%' }} /></div></div>)}</div>}
      {b.phase === 'choose' && <div style={{ position: 'absolute', left: 60, right: 60, top: 150, display: 'flex', justifyContent: 'center', gap: 70 }}>{b.on.map((c, i) => <div key={c.id} style={{ ...paper, width: 540, padding: 18, rotate: i ? '1.5deg' : '-1.5deg' }}><Fit max={40} style={{ height: 90, fontWeight: 700 }}>{\`\${i ? 'B' : 'A'}: the end of \${c.victim}\`}</Fit><Sketch drawing={c.drawing} pens={PENS} /></div>)}</div>}
      {wallOn && scene && <>
        <div style={{ ...paper, position: 'absolute', left: 70, top: 140, width: 510, padding: 16, rotate: '-1deg' }}><Fit max={38} style={{ height: 86, fontWeight: 700 }}>{\`Found beside \${scene.victim}\`}</Fit><Sketch drawing={scene.drawing} pens={PENS} label="The weapon at the scene" />
          {v && <b className="pop" style={{ position: 'absolute', left: '50%', top: '52%', translate: '-50% -50%', rotate: '-12deg', whiteSpace: 'nowrap', padding: '10px 26px', border: \`10px solid \${v.guilty ? '#b3283a' : '#1e7a5a'}\`, color: v.guilty ? '#b3283a' : '#1e7a5a', background: '#f8f0dcd8', font: '700 62px/1.1 var(--font-display)' }}>{v.guilty ? 'Guilty' : v.accused ? 'Innocent' : 'No case'}</b>}</div>
        <div style={{ position: 'absolute', left: 620, right: 50, top: 140, height: 590, display: 'grid', gridTemplateColumns: \`repeat(\${cols}, \${size - 24}px)\`, gap: '18px 18px', justifyContent: 'center', alignContent: 'center' }}>
          {b.wall.map((w) => { const voters = Object.entries(b.votes).filter(([, x]) => x === w.by); const hit = v?.accused === w.by; return (
            <div key={w.by} style={{ ...paper, padding: 6, position: 'relative', outline: hit ? \`10px solid \${v.guilty ? '#e04a5c' : '#45c98a'}\` : undefined, opacity: v && !hit ? 0.7 : 1 }}><Sketch drawing={w.drawing} pens={PENS} /><div style={{ textAlign: 'center' }}><Tag id={w.by} players={players} size={34} style={{ maxWidth: '100%' }} /></div>
              <div style={{ position: 'absolute', right: -8, top: -14, display: 'flex' }}>{voters.map(([id]) => { const p = findPlayer(players, id); return <span key={id} style={{ width: 46, marginLeft: -10 }}><Avatar avatar={p.avatar} colour={p.colour} className="w-full" /></span> })}</div></div>) })}
        </div>
      </>}
      {v && <div style={{ position: 'absolute', left: 60, right: 60, bottom: 34, height: 196, borderRadius: 20, background: '#07120fe0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, padding: '14px 26px', textAlign: 'center' }}>
        <Fit max={38} style={{ fontWeight: 700 }}>{v.guilty ? \`\${findPlayer(players, v.accused!).name} did it, and hid the letter \${v.letter} in the drawing. Right accusations: +500\` : v.accused ? \`It was not \${findPlayer(players, v.accused).name}. The murderer is still among you.\` : 'The votes are level, so nobody is convicted. The murderer is still among you.'}</Fit>
        <Fit max={38} style={{ fontWeight: 700, color: GOLD }}>{\`\${findPlayer(players, v.host).name} had invited the victim. \${v.hosts.length ? \`\${v.hosts.map((id) => findPlayer(players, id).name).join(', ')} knew: +250\` : 'Nobody knew.'}\`}</Fit>
      </div>}
      {b.phase === 'freeze' && <div style={{ position: 'absolute', inset: '200px 150px 200px', display: 'grid', placeItems: 'center' }}><Fit max={60} style={{ height: 400, fontWeight: 700 }}>Every unsolved case comes by once more. You have a few seconds for each.</Fit></div>}
      {b.cold && <div style={{ position: 'absolute', left: 74, top: 52, fontSize: 32, fontWeight: 700 }}>{b.cold.at} of {b.cold.of}</div>}
      {b.phase === 'archive' && (many ? <div style={{ position: 'absolute', left: 50, right: 50, top: 130, bottom: 40, display: 'grid', gridTemplateColumns: \`repeat(\${acols}, minmax(0, 1fr))\`, gap: 14, alignContent: 'center' }}>
        {b.archive.map((c) => <div key={c.id} style={{ ...paper, padding: '6px 8px', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', justifyItems: 'center' }}><Fit max={28} style={{ height: 62, width: '100%', fontWeight: 700 }}>{c.victim}</Fit>{c.drawing && <div style={{ width: small }}><Sketch drawing={c.drawing} pens={PENS} /></div>}<Tag id={c.killer} players={players} size={42} style={{ maxWidth: '100%' }} /><span style={{ fontSize: 24, fontWeight: 700 }}>hid {c.letter}, {c.found ? \`found by \${c.found}\` : 'not found'}</span></div>)}
      </div> : <Fit max={54} style={{ position: 'absolute', inset: '250px 150px', fontWeight: 700 }}>Every single murderer was caught. What a night.</Fit>)}
      {waits && <Crowd ids={b.order} done={b.done} players={players} size={wallOn || b.phase === 'choose' ? 84 : 100} style={{ position: 'absolute', left: 60, right: 60, bottom: 42 }} />}
    </Stage>
  )
}
`;export{e as default};