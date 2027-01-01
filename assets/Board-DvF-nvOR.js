var e=`import type { CSSProperties } from 'react'
import { Avatar } from '../../../ui/avatars'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { HOLD, type Public, type TestKind } from './engine'
import { Clapper, Lamp, Studio } from './Studio'

const big: CSSProperties = { font: '700 62px/1.05 var(--font-display)', color: '#f6e7c1', textShadow: '0 5px 0 #0f171e' }
const paper: CSSProperties = { background: '#f6e7c1', color: '#1d2730', borderRadius: 10, boxShadow: '0 12px 24px #0008' }
export const TEST: Record<TestKind, [string, string]> = {
  taps: ['Running on the spot', 'Tap as fast as you can until the time is up.'], stop: ['Hold that pose', \`Hold it for exactly \${HOLD / 1000} seconds. There is no clock.\`],
  count: ['Flashbulbs', 'How many flashbulbs went off? The closest wins.'], sum: ['The bill, please', 'Add it up. The first right answer wins.'],
}
const said = (kind: TestKind, v: number) => (kind === 'taps' ? \`\${v} taps\` : kind === 'stop' ? \`\${(v / 1000).toFixed(2)} s\` : \`\${v}\`)

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const P = (id: string, w: number, style?: CSSProperties) => <span style={{ width: w, display: 'block', ...style }}><Avatar avatar={findPlayer(players, id).avatar} colour={findPlayer(players, id).colour} className="w-full" /></span>
  const calling = b.at >= 0
  const part = b.parts[b.at]
  const ids = Object.keys(b.tally).sort((x, y) => b.tally[y]!.length - b.tally[x]!.length)
  const title = b.phase === 'choose' ? 'What are we shooting?' : b.phase === 'cast' ? b.picture! : b.phase === 'test' ? 'Screen test!' : b.phase === 'credits' ? 'Starring' : \`\${b.picture}\`
  return (
    <Stage label={part ? \`Who plays the \${part}?\` : title} style={{ color: '#f6e7c1' }}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0, borderRadius: 24 }} aria-hidden="true"><Studio /><g transform="translate(70 900)"><Lamp on={calling} /></g><g transform="translate(1330 900) scale(-1 1)"><Lamp on={calling} /></g></svg>
      <div style={{ position: 'absolute', left: 170, right: 170, top: 76, height: 80, display: b.phase === 'role' || b.phase === 'given' ? 'none' : undefined }}><Fit max={60} style={{ height: '100%', ...big }}>{title}</Fit></div>
      {(b.phase === 'choose' || b.phase === 'cast' || b.phase === 'test') && <Seconds clock={clock} style={{ position: 'absolute', right: 24, top: 24, background: '#f2c14e', color: '#231803', borderRadius: 12, padding: '14px 22px', font: '700 42px/1 var(--font-display)' }} />}
      {b.phase === 'choose' && (
        <div style={{ position: 'absolute', left: 250, right: 250, top: 190, display: 'grid', gap: 16 }}>{b.choices.map((c, i) => <div key={c.title} className="rise" style={{ ...paper, animationDelay: \`\${i * 90}ms\`, height: 94, padding: '0 30px', borderLeft: '22px solid #b8862f' }}><Fit max={46} style={{ height: '100%', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{c.title}</Fit></div>)}</div>
      )}
      {b.phase === 'cast' && (
        <>
          <p style={{ position: 'absolute', left: 0, right: 0, top: 164, textAlign: 'center', fontSize: 36, fontWeight: 600 }}>Who should play what? Think of what the others will say.</p>
          <div style={{ ...paper, position: 'absolute', left: 290, right: 290, top: 234, height: 530, padding: '20px 40px', display: 'grid', gridAutoRows: '1fr', gap: 8 }}>{b.parts.map((p) => <div key={p} style={{ borderBottom: '3px dashed #b8862f88', minHeight: 0 }}><Fit max={44} style={{ height: '100%', fontWeight: 700 }}>{p}</Fit></div>)}</div>
        </>
      )}
      {(b.phase === 'role' || b.phase === 'given') && part && (
        <>
          <div style={{ position: 'absolute', left: 340, top: 100, width: 720, height: 290 }}><svg viewBox="-4 0 330 274" preserveAspectRatio="none" style={{ width: '100%', height: '100%', overflow: 'visible' }} aria-hidden="true"><Clapper /></svg><div style={{ position: 'absolute', left: 30, right: 30, top: 112, height: 160 }}><Fit key={part} className="pop" max={64} style={{ height: '100%', color: '#f2c14e', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{part}</Fit></div></div>
          {b.phase === 'role' && (
            <div style={{ position: 'absolute', left: 40, right: 40, top: 440, height: 480, display: 'flex', justifyContent: 'center', gap: 22 }}>
              {ids.length === 0 && <p style={{ fontSize: 40, fontWeight: 700, alignSelf: 'center' }}>Nobody had an idea.</p>}
              {ids.map((id, i) => <div key={id} className="rise" style={{ ...paper, animationDelay: \`\${i * 120}ms\`, width: 205, padding: '16px 14px 12px', display: 'grid', alignContent: 'start', justifyItems: 'center', gap: 10 }}>{P(id, 150)}<Fit max={28} style={{ width: '100%', height: 60, fontWeight: 700 }}>{findPlayer(players, id).name}</Fit><b style={{ font: '700 46px/1 var(--font-display)', color: '#a5671a' }}>{b.tally[id]!.length}</b><div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>{b.tally[id]!.map((v) => <span key={v} style={{ position: 'relative' }}>{P(v, 50)}{b.sure.includes(v) && <span style={{ position: 'absolute', right: -8, top: -10, color: '#c0392b', fontSize: 30 }}>★</span>}</span>)}</div></div>)}
            </div>
          )}
          {b.phase === 'given' && (
            <div style={{ position: 'absolute', left: 60, right: 60, top: 430, display: 'grid', justifyItems: 'center', gap: 14 }}>
              {b.winner ? <><div className="land" style={{ borderRadius: '50%', boxShadow: '0 0 0 12px #f2c14e, 0 0 80px #ffe7ae' }}>{P(b.winner, 220)}</div><div style={{ height: 70, width: 900, marginTop: 14 }}><Fit max={54} style={{ height: '100%', ...big, fontSize: undefined }}>{findPlayer(players, b.winner).name}</Fit></div></> : <p style={{ ...big, marginTop: 90 }}>Cut from the picture</p>}
              {b.test?.tries && b.test.tries.length > 0 && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>{b.test.tries.map((t) => <span key={t.id} style={{ ...paper, padding: '6px 18px', fontSize: 28, fontWeight: 700 }}>{findPlayer(players, t.id).name}: {said(b.test!.kind, t.value)}</span>)}{b.test.n ? <span style={{ fontSize: 30, fontWeight: 700, alignSelf: 'center' }}>It was {b.test.n}.</span> : null}</div>}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>{b.order.filter((id) => b.gained[id]).map((id) => <Tag key={id} id={id} players={players} size={50} extra={<b style={{ color: '#f2c14e' }}>+{b.gained[id]}</b>} />)}</div>
            </div>
          )}
        </>
      )}
      {b.phase === 'test' && b.test && (
        <div style={{ position: 'absolute', left: 120, right: 120, top: 180, display: 'grid', justifyItems: 'center', gap: 26 }}>
          <p style={{ fontSize: 36, fontWeight: 600 }}>The group is split. Who is the real {part}?</p>
          <div style={{ display: 'flex', gap: 40 }}>{b.test.ids.map((id) => <div key={id} style={{ display: 'grid', justifyItems: 'center', gap: 10 }}>{P(id, 150)}<Tag id={id} players={players} size={44} /></div>)}</div>
          <div style={{ ...paper, padding: '24px 50px', textAlign: 'center', width: '100%' }}><b style={{ font: '700 50px/1.1 var(--font-display)' }}>{TEST[b.test.kind][0]}</b><p style={{ fontSize: 34, fontWeight: 600, marginTop: 8 }}>{TEST[b.test.kind][1]}</p>
            {b.test.kind === 'sum' && <p style={{ font: '700 74px/1.2 var(--font-display)' }}>{b.test.terms.join(' + ')}</p>}</div>
        </div>
      )}
      {b.phase === 'credits' && (
        <div style={{ position: 'absolute', left: 160, right: 160, top: 176, height: 640, display: 'grid', gridAutoRows: '1fr', gap: 12 }}>{b.order.map((id, i) => <div key={id} className="rise" style={{ ...paper, animationDelay: \`\${i * 350}ms\`, display: 'flex', alignItems: 'center', gap: 22, padding: '4px 26px', minHeight: 0 }}>{P(id, 84, { flexShrink: 0 })}<Fit max={34} style={{ width: 290, height: '80%', fontWeight: 700 }}>{findPlayer(players, id).name}</Fit><span style={{ fontSize: 26, color: '#8a6424' }}>as</span><Fit max={36} style={{ flex: 1, height: '92%', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{b.credits[id] ?? ''}</Fit></div>)}</div>
      )}
      {(b.phase === 'choose' || b.phase === 'cast' || b.phase === 'test') && <Crowd ids={b.phase === 'test' ? b.test!.ids : b.order} done={b.done} players={players} size={92} style={{ position: 'absolute', left: 0, right: 0, bottom: 40 }} />}
    </Stage>
  )
}
`;export{e as default};