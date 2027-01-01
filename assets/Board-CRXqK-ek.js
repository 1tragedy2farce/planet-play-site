var e=`import type { CSSProperties } from 'react'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { HOUSE, LAST_VALUE, type Public } from './engine'
import { Mask, RED, TEAL } from './Mask'

const poster: CSSProperties = { background: '#fff2c9', color: '#2a0b2b', boxShadow: '0 12px 24px #0008, inset 0 0 0 6px #2a0b2b, inset 0 0 0 12px #fff2c9, inset 0 0 0 15px #e0322d' }
const Face = ({ side, size }: { side: number; size: number }) => <svg viewBox="0 0 200 220" style={{ width: size, flexShrink: 0 }} aria-hidden="true"><Mask main={side ? TEAL : RED} trim={side ? '#ffd23f' : '#fff2c9'} /></svg>

/** An answer. In the tag team round it has several lines. */
const Lines = ({ text, max }: { text: string; max: number }) => {
  const all = text.split('\\n')
  return all.length === 1 ? <Fit max={max} style={{ height: '100%', fontWeight: 800 }}>{text}</Fit> : <div style={{ height: '100%', display: 'grid', gridAutoRows: 'minmax(0, 1fr)', gap: 8 }}>{all.map((l, i) => <Fit key={i} max={50} style={{ fontWeight: 800, background: '#0002', borderRadius: 12, padding: '0 12px' }}>{l}</Fit>)}</div>
}
/** Two finished panels and an empty one. */
const Strip = ({ lines, ends }: { lines: [string, string]; ends?: string | undefined }) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22, height: '100%' }}>
    {[...lines, ends ?? '?'].map((t, i) => <div key={i} style={{ background: ['#ffe08a', '#9fdcd4', '#ffb3a6'][i], border: '8px solid #2a0b2b', borderRadius: 6, display: 'flex', flexDirection: 'column', padding: 16, gap: 10, minHeight: 0 }}><Fit max={i === 2 && !ends ? 130 : 46} style={{ flex: 1, background: '#fff', color: '#2a0b2b', borderRadius: 26, padding: '10px 18px', fontWeight: 800 }}>{t}</Fit><div style={{ display: 'flex', justifyContent: 'space-between', transform: i === 1 ? 'scaleX(-1)' : undefined }}><Face side={i === 1 ? 1 : 0} size={i === 2 ? 130 : 160} /><Face side={i === 1 ? 0 : 1} size={i === 2 ? 130 : 100} /></div></div>)}
  </div>
)

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const f = b.final
  const ask = f && { event: f.prompt, tag: f.prompt, comic: f.answers.length ? f.strip?.join(' … ') ?? '' : 'Write the last panel', word: \`Use the word “\${f.prompt}”\`, acronym: \`What does \${f.prompt} mean?\` }[b.finale]
  const [x, end] = [b.bout, b.bout?.end]
  const big = b.phase === 'write' ? (b.round > 2 ? 'Tag team' : \`Round \${b.round}\`) : b.phase === 'break' ? (b.round === 1 ? 'Double points!' : 'The main event!') : ''
  const verdict = end && { votes: end.share[0] === end.share[1] ? 'Split decision!' : 'Winner!', knockout: 'KNOCKOUT!', jinx: 'JINX! No points', walkover: 'Walkover!', nothing: '' }[end.verdict]
  return (
    <Stage label={x?.prompt ?? f?.prompt ?? big} style={{ color: '#fff' }}>
      {!f && [0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: -10, right: -10, bottom: 40 + i * 62, height: 14, borderRadius: 9, background: ['#fff2c9', '#e0322d', '#fff2c9'][i], boxShadow: '0 6px 8px #0007', opacity: 0.9 }} />)}
      <Seconds clock={b.phase === 'write' || b.phase.startsWith('last-') || b.phase === 'vote' ? clock : null} style={{ position: 'absolute', zIndex: 2, right: 6, top: 0, minWidth: 110, height: 104, padding: '0 14px', display: 'grid', placeItems: 'center', background: '#ffd23f', color: '#2a0b2b', font: '600 39px/1 var(--font-display)', transform: 'rotate(5deg)', boxShadow: '0 8px 14px #0007, inset 0 0 0 5px #2a0b2b' }} />
      {big && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', alignContent: 'center', gap: 34 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}><Face side={0} size={250} /><span style={{ font: '600 70px/1 var(--font-display)', color: '#ffd23f', textShadow: '6px 7px 0 #2a0b2b' }}>VS</span><Face side={1} size={250} /></div>
          <h2 className="pop" style={{ ...poster, padding: '26px 60px', fontSize: 120, lineHeight: 1, transform: 'rotate(-2deg)', letterSpacing: 2 }}>{big}</h2>
          {b.phase === 'write' && <><p style={{ fontSize: 40, fontWeight: 700, background: '#1c0719d0', padding: '8px 28px', borderRadius: 14 }}>{b.round > 2 ? 'One setup, three answers each. Be funny.' : 'Two setups are on your phone. Be funny.'}</p><Crowd ids={b.order} done={b.done} players={players} size={100} /></>}
        </div>
      )}
      {x && (
        <>
          <div key={x.prompt} className="rise" style={{ ...poster, position: 'absolute', left: 40, right: 140, top: 20, height: 220, padding: '24px 44px', transform: 'rotate(-.6deg)' }}><Fit max={76} style={{ height: '100%', fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: 1 }}>{x.prompt}</Fit></div>
          {[0, 1].map((side) => {
            const won = end && end.verdict !== 'jinx' && end.points[side]! > end.points[1 - side]!
            const lost = end && end.points[side]! < end.points[1 - side]!
            return (
              <div key={side} style={{ position: 'absolute', top: 285, [side ? 'right' : 'left']: 10, width: 660, textAlign: 'center' }}>
                <div className={end?.verdict === 'knockout' && lost ? 'shake' : 'rise'} style={{ height: 300, borderRadius: 18, padding: 24, background: side ? TEAL : RED, boxShadow: won ? '0 0 0 10px #ffd23f, 0 0 60px #ffd23f' : 'inset 0 0 0 8px #0003, 0 12px 20px #0008', opacity: lost ? 0.55 : 1, transform: \`rotate(\${side ? 1 : -1}deg) \${won ? 'scale(1.03)' : ''}\`, transition: 'all .4s' }}><Lines max={84} text={x.answers[side] || 'No show'} /></div>
                <div style={{ marginTop: 26, display: 'flex', gap: 22, justifyContent: 'center', alignItems: 'center', minHeight: 150 }}>
                  <Face side={side} size={118} />
                  {end && <div className="pop" style={{ display: 'grid', gap: 10, justifyItems: 'start' }}>{end.writers[side] === HOUSE ? <b style={{ fontSize: 40 }}>The house</b> : <Tag id={end.writers[side as 0 | 1]} players={players} size={58} />}<span style={{ font: '600 36px/1 var(--font-display)', color: '#ffd23f', textShadow: '3px 4px 0 #1c0719' }}>{end.verdict === 'votes' || end.verdict === 'knockout' ? \`\${end.share[side]}%  \` : ''}+{end.points[side]!.toLocaleString('en-US')}</span>{end.quips[side] && <span style={{ fontSize: 26, fontWeight: 700 }}>House answer: half points</span>}</div>}
                </div>
                {end && <Crowd ids={end.votes[side]!} done={end.votes[side]!} players={players} size={60} style={{ marginTop: 14 }} />}
              </div>
            )
          })}
          {verdict ? <div className="pop" style={{ position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center' }}><span style={{ display: 'inline-block', background: '#ffd23f', color: '#2a0b2b', padding: '12px 46px', font: '600 45px/1 var(--font-display)', letterSpacing: 2, transform: 'rotate(-2deg)', boxShadow: '0 10px 18px #0008, inset 0 0 0 6px #2a0b2b' }}>{verdict}</span></div>
            : <Crowd ids={b.order.filter((id) => !b.done.includes(id) || x.voted.includes(id))} done={x.voted} players={players} size={86} style={{ position: 'absolute', left: 0, right: 0, bottom: 30 }} />}
        </>
      )}
      {f && (
        <>
          <div style={{ ...poster, position: 'absolute', left: 30, right: 150, top: 10, height: 190, padding: '20px 40px' }}><div style={{ textAlign: 'center', color: '#c4283a', font: '600 24px/1 var(--font-display)', letterSpacing: 2 }}>The main event: {LAST_VALUE.toLocaleString('en-US')} points</div><Fit max={62} style={{ height: 116, fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: 1 }}>{ask!}</Fit></div>
          {f.answers.length ? (
            <div style={{ position: 'absolute', inset: '232px 0 120px', display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: '1fr', gap: 18 }}>
              {f.answers.map((a, i) => {
                const best = a.points > 0 && a.points === Math.max(...f.answers.map((z) => z.points))
                return (
                  <div key={i} className="rise" style={{ animationDelay: \`\${i * 0.08}s\`, minHeight: 0, borderRadius: 16, background: i % 4 === 0 || i % 4 === 3 ? RED : TEAL, padding: '10px 22px', display: 'flex', flexDirection: 'column', boxShadow: best ? '0 0 0 9px #ffd23f, 0 0 50px #ffd23f' : 'inset 0 0 0 7px #0003, 0 8px 14px #0007' }}>
                    <Fit max={54} style={{ flex: 1, fontWeight: 800 }}>{a.text}</Fit>
                    {a.by && <div className="fade" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><Tag id={a.by} players={players} size={46} /><span style={{ font: '600 26px/1 var(--font-display)', color: '#ffe680' }}>{b.finale === 'event' ? \`\${a.votes} \${a.votes === 1 ? 'vote' : 'votes'}, \` : ''}+{a.points.toLocaleString('en-US')}</span></div>}
                  </div>
                )
              })}
            </div>
          ) : <div style={{ position: 'absolute', inset: '250px 30px 150px', display: 'grid', placeItems: 'center' }}>{f.strip ? <Strip lines={f.strip} /> : <Face side={0} size={420} />}</div>}
          {b.phase !== 'last-result' && <Crowd ids={b.order} done={b.done} players={players} size={80} style={{ position: 'absolute', left: 0, right: 0, bottom: 10 }} />}
          {b.phase === 'last-result' && f.answers.length > 0 && <p style={{ position: 'absolute', left: 0, right: 0, bottom: 24, textAlign: 'center', font: '600 35px/1 var(--font-display)', color: '#ffd23f' }}>{name([...f.answers].sort((p, q) => q.points - p.points)[0]!.by!)} takes the main event!</p>}
        </>
      )}
    </Stage>
  )
}
`;export{e as default};