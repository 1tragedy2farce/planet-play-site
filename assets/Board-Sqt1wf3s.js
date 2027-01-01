var e=`import type { CSSProperties } from 'react'
import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { Sketch } from '../../party/Sketch'
import { Fit, Stage } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import type { Answer, Public } from './engine'
import { Bell, Meadow, Sheep } from './Meadow'
import { KINDS } from './tests'

const card: CSSProperties = { background: '#fff8ec', color: '#33243c', borderRadius: 22, boxShadow: 'inset 0 0 0 6px #33243c, inset 0 0 0 11px #fff8ec, inset 0 0 0 14px #33243c33, 0 14px 24px #0005' }
const PENS = ['#33243c', '#f25f5c', '#3f7fb8', '#5f9455']

const Reply = ({ a, options }: { a: Answer | undefined; options: string[] }) =>
  a?.drawing ? <Sketch drawing={a.drawing} pens={PENS} className="h-full w-full" label="Drawing" /> : <Fit max={48} style={{ height: '100%', fontWeight: 800 }}>{a?.text ?? (a?.n !== undefined ? options[a.n]! : 'No answer')}</Fit>

export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const t = b.test
  const w = \`\${b.wolves} \${b.wolves === 1 ? 'wolf' : 'wolves'}\`
  const [title, text] =
    b.phase === 'roles' ? ['Good morning, flock', \`There \${b.wolves === 1 ? 'is' : 'are'} \${w} among you. Look at your phone.\`]
    : b.phase === 'plan' ? [\`\${name(b.shepherd)} is the shepherd\`, 'Choosing a test, and who has to take it.']
    : b.phase === 'call' && t ? [KINDS[t.kind].title, \`\${t.crew.map(name).join(', ')}: step forward.\`]
    : b.phase === 'work' && t ? [KINDS[t.kind].title, KINDS[t.kind].how]
    : b.phase === 'accuse' ? [\`\${name(b.ringer!)} rings the bell!\`, \`Naming \${b.wolves === 1 ? 'a suspect' : \`\${b.wolves} suspects\`}.\`]
    : b.phase === 'judge' ? ['Send them away?', \`\${b.accused.map(name).join(', ')}. Everybody else must say yes.\`]
    : b.phase === 'stay' ? [b.verdict ? 'They may stay' : 'Never mind', b.verdict ? \`\${b.verdict.no.length} of you said no.\` : 'Nobody was sent away.']
    : b.end ? [b.end.winner === 'flock' ? 'The flock is safe' : 'The wolves win', b.end.why]
    : [null, null]
  const n = b.order.length
  const step = 1340 / n
  const front = (id: string) => (b.phase === 'judge' || b.phase === 'stay' ? b.accused.includes(id) : !!t?.crew.includes(id) && b.phase !== 'plan')
  return (
    <Stage label={title ?? t?.prompt ?? 'The field'}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0, borderRadius: 24 }} role="img" aria-label={\`\${Math.round(b.day * 100)} percent of the day is left\`}><Meadow day={b.end?.winner === 'wolves' ? 0 : b.day} /></svg>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 612, height: 14, borderRadius: 7, background: '#251a3066' }} aria-hidden="true"><div style={{ height: '100%', width: \`\${(1 - b.day) * 100}%\`, borderRadius: 7, background: '#ffd35c', transition: 'width 1s linear' }} /><svg viewBox="-60 -60 120 120" width="76" style={{ position: 'absolute', left: \`calc(\${(1 - b.day) * 100}% - 38px)\`, top: -31, transition: 'left 1s linear' }}><circle r="54" fill={b.day < 0.25 ? '#f25f5c' : '#ffd35c'} stroke="#251a30" strokeWidth="8" /></svg></div>
      {title && <div key={b.phase} className="pop" style={{ ...card, position: 'absolute', left: 150, right: 150, top: 50, height: 270, padding: '30px 44px', display: 'flex', flexDirection: 'column', gap: 8 }}><Fit max={74} style={{ flex: 1.200, fontFamily: 'var(--font-display)', fontWeight: 700 }}>{title}</Fit><Fit max={42} style={{ flex: 1, fontWeight: 700 }}>{text!}</Fit></div>}
      {b.phase === 'talk' && t && (
        <>
          <div style={{ ...card, position: 'absolute', left: 50, right: 50, top: 24, height: 128, padding: '18px 34px' }}><Fit max={54} style={{ height: '100%', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{t.prompt!}</Fit></div>
          <div style={{ position: 'absolute', left: 50, right: 50, top: 170, height: 400, display: 'grid', gridTemplateColumns: \`repeat(\${t.crew.length}, minmax(0, \${t.kind === 'draw' ? '420px' : '1fr'}))\`, justifyContent: 'center', gap: 20 }}>
            {t.crew.map((id) => { const p = findPlayer(players, id); return <div key={id} className="rise" style={{ ...card, minWidth: 0, padding: 20, display: 'flex', flexDirection: 'column', gap: 6, boxShadow: \`inset 0 0 0 9px \${colourOf(p.colour).hex}, 0 14px 24px #0005\` }}><div style={{ flex: 1, minHeight: 0 }}><Reply a={b.answers?.[id]} options={t.options} /></div><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 28, fontWeight: 800 }}><span style={{ width: 52, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="w-full" /></span><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span></div></div> })}
          </div>
        </>
      )}
      {b.phase === 'accuse' && <svg className="shake" viewBox="-80 -80 160 140" style={{ position: 'absolute', left: 560, top: 330, width: 250 }} aria-hidden="true"><Bell /></svg>}
      {b.order.map((id, i) => {
        const p = findPlayer(players, id)
        const up = front(id)
        const wolf = !!b.end?.wolves.includes(id)
        const size = Math.min(230, step * 1.080)
        const vote = b.verdict ? (b.verdict.yes.includes(id) ? 'yes' : b.verdict.no.includes(id) ? 'no' : null) : null
        return (
          <div key={id} style={{ position: 'absolute', left: 30 + step * i, width: step, bottom: 14, transform: \`translateY(\${up ? 0 : -34}px)\`, transition: 'transform .5s', display: 'grid', justifyItems: 'center' }} aria-label={\`\${p.name}\${b.shepherd === id ? ', the shepherd' : ''}\${wolf ? ', a wolf' : ''}\`}>
            <div style={{ position: 'relative', width: size, filter: up || !t || b.phase === 'plan' || b.phase === 'talk' || b.end || b.phase === 'accuse' || b.phase === 'stay' ? undefined : 'brightness(.8)' }}>
              <svg viewBox="-120 -240 240 250" width="100%" style={{ display: 'block', overflow: 'visible' }} aria-hidden="true"><Sheep band={colourOf(p.colour).hex} wolf={wolf} />{b.shepherd === id && !b.end && <path d="M104 6V-190Q104 -232 74 -228Q50 -222 58 -196" fill="none" stroke="#8b5a2b" strokeWidth="13" strokeLinecap="round" />}</svg>
              <span style={{ position: 'absolute', left: '29%', top: '6%', width: '42%' }}><Avatar avatar={p.avatar} colour={p.colour} className="w-full" badge={false} /></span>
              {b.done.includes(id) && <span className="pop" style={{ position: 'absolute', right: '8%', top: '12%', width: 46, height: 46, borderRadius: '50%', background: '#60e6b0', color: '#06281b', display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 900 }}>✓</span>}
              <svg viewBox="-56 -66 112 120" style={{ position: 'absolute', left: '42%', top: '66%', width: '17%' }} role="img" aria-label={b.rung.includes(id) ? 'has used the bell' : 'can still ring the bell'}>{!b.rung.includes(id) && <Bell />}</svg>
              {vote && <span className="pop" style={{ position: 'absolute', left: 0, right: 0, top: -40, textAlign: 'center', fontSize: 34, fontWeight: 900, color: vote === 'no' ? '#ffd35c' : '#fff', textShadow: '0 3px 6px #1d1426, 0 0 12px #1d1426' }}>{vote === 'no' ? 'No' : 'Yes'}</span>}
            </div>
            <div style={{ maxWidth: step - 4, background: '#251a30d8', color: '#fff8ec', borderRadius: 20, padding: '4px 10px', fontSize: 24, fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
          </div>
        )
      })}
    </Stage>
  )
}
`;export{e as default};