var e=`import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { inGaps } from './facts'
import { SPECIMENS } from './Specimens'

const paper = { background: 'linear-gradient(175deg, #f7edcf, #e4d2a3)', color: '#2a1a0d', boxShadow: '0 8px 16px #0009' }
const Knob = () => <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff0bf, #b4863b 55%, #6a4a17)', boxShadow: '0 4px 6px #0008' }} />

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const Thing = SPECIMENS[(b.round * 3 + b.question) % SPECIMENS.length]!
  const now = b.bluff?.open.at(-1)
  const say = b.phase === 'drawer' ? \`\${name(b.chooser)} opens a drawer\` : b.phase === 'break' ? (b.round === 3 ? 'The last exhibit' : 'Round 2') : b.fact!.drawer
  return (
    <Stage label={b.fact?.text ?? say} style={{ color: '#f3e7c4' }}>
      <div style={{ position: 'absolute', inset: '0 0 0', borderRadius: 24, background: 'linear-gradient(170deg, #5f3a20, #35200f)', boxShadow: 'inset 0 0 0 10px #8a5d30, inset 0 0 0 16px #2a180b, 0 16px 30px #000a' }} />
      <div style={{ position: 'absolute', left: 40, right: 40, top: 30, display: 'flex', alignItems: 'center', gap: 22, height: 84 }}>
        <h2 style={{ flex: 1, fontSize: 56, lineHeight: 1, color: '#f2d592' }}>{say}</h2>
        {b.phase !== 'break' && <span style={{ fontSize: 30, color: '#d8c394' }}>Truth: {b.worth.toLocaleString('en-US')}</span>}
        <Seconds clock={b.phase === 'break' || b.phase === 'reveal' ? null : clock} style={{ width: 84, height: 84, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#f7edcf', color: '#2a1a0d', boxShadow: '0 0 0 8px #b4863b', font: '700 32px/1 var(--font-display)' }} />
      </div>
      {b.phase === 'drawer' && (
        <div style={{ position: 'absolute', inset: '140px 46px 46px', display: 'grid', gridAutoRows: '1fr', gap: 18 }}>
          {b.drawers.map((d, i) => <div key={d} className="rise" style={{ animationDelay: \`\${i * 0.07}s\`, borderRadius: 12, background: 'linear-gradient(175deg, #8a5630, #5a3519)', boxShadow: 'inset 0 0 0 5px #35200f, inset 0 5px 0 5px #a86f41, 0 5px 0 #20120a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 60px' }}><Knob /><Fit max={52} style={{ ...paper, width: 760, height: '62%', borderRadius: 4, padding: '8px 20px 0', boxShadow: '0 0 0 7px #b4863b' }}>{d}</Fit><Knob /></div>)}
        </div>
      )}
      {b.phase === 'break' && <div style={{ position: 'absolute', inset: '130px 60px 60px', display: 'grid', placeItems: 'center', alignContent: 'center', gap: 50 }}><svg viewBox="-130 -140 260 260" style={{ height: 380 }}><circle r="126" cy="-8" fill="#efe2bd" stroke="#b4863b" strokeWidth="9" /><Thing /></svg><p className="pop" style={{ font: '700 74px/1 var(--font-display)', color: '#f2d592' }}>{b.round === 3 ? 'Triple points' : 'Double points'}</p></div>}
      {b.fact && (
        <div style={{ ...paper, position: 'absolute', left: 46, right: 46, top: 132, height: b.phase === 'lie' ? 470 : 216, borderRadius: 6, padding: '26px 50px 18px', transition: 'height .4s' }}>
          <span style={{ position: 'absolute', left: '50%', top: -10, width: 28, height: 28, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #ff9a86, #b3271c)', boxShadow: '0 5px 6px #0007' }} />
          <Fit key={b.fact.truth ?? ''} max={b.phase === 'lie' ? 72 : 48} style={{ height: '100%' }}>{b.fact.truth ? inGaps(b.fact.text, b.fact.truth.toUpperCase()) : b.fact.text.replaceAll('____', '\\u2009________\\u2009')}</Fit>
        </div>
      )}
      {b.phase === 'lie' && (
        <div style={{ position: 'absolute', inset: '636px 46px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-around' }}>
          <svg viewBox="-130 -140 260 260" style={{ height: 270 }} aria-hidden="true"><circle r="126" cy="-8" fill="#efe2bd" stroke="#b4863b" strokeWidth="9" /><Thing /></svg>
          <div style={{ display: 'grid', gap: 34, justifyItems: 'center' }}><p style={{ fontSize: 42 }}>{b.fact!.gaps > 1 ? 'Fill both gaps with a convincing lie.' : b.fact!.pair ? 'One lie that works for both.' : 'Fill the gap with a convincing lie.'}</p><Crowd ids={b.order} done={b.done} players={players} size={b.order.length > 6 ? 78 : 94} /></div>
        </div>
      )}
      {b.bluff && (
        <div style={{ position: 'absolute', left: 46, right: 46, top: 374, bottom: 142, display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: '1fr', gap: 16 }}>
          {b.bluff.options.map((o, i) => {
            const open = b.bluff!.open.find((x) => x.option === i)
            const lit = now?.option === i
            return (
              <div key={i} style={{ ...paper, minHeight: 0, borderRadius: 6, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 12, transition: 'all .4s', background: open?.truth ? 'linear-gradient(170deg, #bfe8c9, #6fb98a)' : open ? '#d9b9a6' : paper.background, opacity: b.phase === 'reveal' && !open ? 0.5 : 1, boxShadow: lit ? '0 0 0 7px #ffe08c, 0 10px 26px #000' : paper.boxShadow }}>
                <Fit max={44} style={{ flex: 1, height: '100%' }}>{o.text}</Fit>
                {open && <div className="fade" style={{ display: 'grid', justifyItems: 'end', gap: 4, maxWidth: 250, fontSize: 24, fontWeight: 800, textAlign: 'right' }}><span>{open.truth ? 'TRUE' : open.house ? 'Museum fib' : \`Fib by \${open.by.map(name).join(' and ')}\`}</span>{open.pickers.length > 0 && <Crowd ids={open.pickers} done={open.pickers} players={players} size={42} style={{ gap: 4, transform: 'translateY(7px)' }} />}</div>}
              </div>
            )
          })}
        </div>
      )}
      {b.phase === 'pick' && <Crowd ids={b.order} done={b.done} players={players} size={78} style={{ position: 'absolute', left: 0, right: 0, bottom: 34 }} />}
      {b.phase === 'reveal' && <div style={{ position: 'absolute', left: 30, right: 30, bottom: 34, display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>{b.order.filter((id) => b.gained[id]).map((id) => <Tag key={id} id={id} players={players} size={42} extra={<b style={{ color: b.gained[id]! > 0 ? '#ffd76a' : '#ff9a8c' }}>{b.gained[id]! > 0 ? '+' : ''}{b.gained[id]!.toLocaleString('en-US')}</b>} />)}</div>}
    </Stage>
  )
}
`;export{e as default};