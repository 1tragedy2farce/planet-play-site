var e=`import type { CSSProperties } from 'react'
import { useSvgId } from '../../../ui/planets'
import { Avatar } from '../../../ui/avatars'
import { Sketch } from '../../party/Sketch'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { PENS, shown, type Public } from './engine'
import { Chilli, Flame, Stall } from './Chilli'

const big: CSSProperties = { font: '700 62px/1.05 var(--font-display)', color: '#fff0d6', textShadow: '0 5px 0 #3a100c' }
const paper: CSSProperties = { background: '#fff7e8', color: '#3a1410', borderRadius: 16, boxShadow: '0 12px 24px #0007' }

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const id = useSvgId()
  const d = b.dish
  const end = b.phase === 'reveal'
  const at = (v: number) => (d?.ask.ten ? (v - 0.5) / 10 : v / 100)
  const kitchen = b.kind === 'write' ? 'Write your clue' : b.kind === 'mix' ? 'Mix two things' : 'Draw your clue'
  const num = end && b.answer !== null ? shown(b.answer, d!.ask.ten) : d?.ask.ten ? '? out of 10' : '?%'
  // Guesses close together are stacked.
  const size = b.guesses.length > 5 ? 62 : 72
  const placed: { g: (typeof b.guesses)[number]; x: number; up: number }[] = []
  for (const g of [...b.guesses].sort((p, q) => p.value - q.value)) { const x = at(g.value) * 1000; let up = 0; while (placed.some((p) => p.up === up && Math.abs(p.x - x) < size + 6)) up++; placed.push({ g, x, up }) }
  return (
    <Stage label={d ? d.ask.text.replace('{}', num) : kitchen} style={{ color: '#fff0d6' }}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0, borderRadius: 24 }} aria-hidden="true"><Stall /></svg>
      {b.phase === 'make' && (
        <>
          <h2 style={{ ...big, position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontSize: 92 }}>{kitchen}</h2>
          <p style={{ position: 'absolute', left: 100, right: 100, top: 270, textAlign: 'center', fontSize: 40, fontWeight: 600 }}>{b.kind === 'mix' ? 'A bit of this, a bit of that. Get the amounts right.' : 'Your phone says how hot it has to be. Not more, not less.'}</p>
          <svg viewBox="-70 -20 1090 190" style={{ position: 'absolute', left: 150, top: 370, width: 1100 }} aria-hidden="true"><Chilli id={id} part={1} /></svg>
          <Crowd ids={b.order} done={b.done} players={players} size={112} style={{ position: 'absolute', left: 0, right: 0, top: 660 }} />
        </>
      )}
      {b.phase === 'break' && <div className="pop" style={{ position: 'absolute', left: 80, right: 80, top: 300, textAlign: 'center', display: 'grid', gap: 30 }}><h2 style={{ ...big, fontSize: 124 }}>Round {b.round}</h2><p style={{ fontSize: 50, fontWeight: 700 }}>{b.kind === 'write' ? 'This time you write.' : b.kind === 'mix' ? 'The last one: a blend of two things.' : 'Back to the drawing board.'}</p></div>}
      {(b.phase === 'make' || b.phase === 'guess') && <Seconds clock={clock} style={{ position: 'absolute', right: 20, top: 118, background: '#260a06', color: '#ffd166', borderRadius: 50, padding: '14px 24px', font: '700 42px/1 var(--font-display)' }} />}
      {d && (
        <>
          <div style={{ position: 'absolute', left: 130, right: 160, top: 112, height: 124 }}><Fit max={54} style={{ height: '100%', ...big, fontSize: undefined }}>{d.ask.text.charAt(0).toUpperCase() + d.ask.text.slice(1).replace('{}', num)}</Fit></div>
          <div key={d.number} className="rise" style={{ ...paper, position: 'absolute', left: d.drawing ? 460 : end ? 40 : 180, width: d.drawing ? 480 : end ? 920 : 1040, top: 252, height: d.drawing ? 480 : end ? 300 : 360, padding: d.drawing ? 14 : '30px 50px' }}>{d.drawing ? <Sketch drawing={d.drawing} pens={PENS} className="h-full w-full" label={\`Drawing by \${findPlayer(players, d.by).name}\`} /> : <Fit max={88} style={{ height: '100%', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{d.text!}</Fit>}</div>
          <div style={{ position: 'absolute', left: 40, top: d.drawing ? 470 : end ? 568 : 640, width: 400 }}><Tag id={d.by} players={players} size={62} extra={end && b.gained[d.by] ? <b style={{ color: '#ffd166' }}>+{b.gained[d.by]!.toLocaleString('en-US')}</b> : undefined} /></div>
          <div style={{ position: 'absolute', left: 190, width: 1000, bottom: 46, height: 150 }}>
            <svg viewBox="0 0 1000 150" style={{ width: 1000, height: 150, overflow: 'visible' }} aria-hidden="true"><Chilli id={id} part={end ? at(b.answer!) : 1} /></svg>
            {end && <div className="land" style={{ position: 'absolute', left: at(b.answer!) * 1000 - 5, top: -16, width: 10, height: 182, borderRadius: 5, background: '#fff' }}><b style={{ position: 'absolute', left: -120, width: 250, top: 140, textAlign: 'center', font: '700 46px/1 var(--font-display)', color: '#ffd166', textShadow: '0 3px 0 #260a06, 0 0 12px #260a06' }}>{shown(b.answer!, d.ask.ten).replace(' out of 10', '')}</b></div>}
            <span style={{ position: 'absolute', left: -150, top: 160, width: 420, fontSize: 30, fontWeight: 700, textAlign: 'left' }}>{d.ask.low}</span><span style={{ position: 'absolute', right: -170, top: 160, width: 460, fontSize: 30, fontWeight: 700, textAlign: 'right' }}>{d.ask.high}</span>
            {end && placed.map(({ g, x, up }) => <div key={g.id} className="pop" style={{ position: 'absolute', left: x - size / 2, bottom: 140 + up * (size + 14), width: size }}><Avatar avatar={findPlayer(players, g.id).avatar} colour={findPlayer(players, g.id).colour} className="w-full" />{g.sure && <svg viewBox="-50 -130 100 130" width="40" style={{ position: 'absolute', right: -20, top: -22 }} role="img" aria-label="Extra hot"><Flame /></svg>}</div>)}
          </div>
          {end && <div style={{ position: 'absolute', right: 20, top: 260, width: 400, display: 'grid', gap: 8, justifyItems: 'end', zIndex: 2 }}>{b.guesses.map((g) => <Tag key={g.id} id={g.id} players={players} size={42} extra={<b style={{ color: (b.gained[g.id] ?? 0) < 0 ? '#ff9d8a' : '#ffd166' }}>{(b.gained[g.id] ?? 0) < 0 ? '−' : '+'}{Math.abs(b.gained[g.id] ?? 0).toLocaleString('en-US')}</b>} />)}</div>}
          {b.phase === 'guess' && <Crowd ids={b.order.filter((x) => x !== d.by)} done={b.done} players={players} size={70} style={{ position: 'absolute', right: 30, left: d.drawing ? 960 : 560, top: d.drawing ? 300 : 644, flexWrap: 'wrap' }} />}
        </>
      )}
    </Stage>
  )
}
`;export{e as default};