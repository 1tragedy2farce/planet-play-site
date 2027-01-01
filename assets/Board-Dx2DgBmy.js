var e=`import type { CSSProperties } from 'react'
import { Ink } from '../../party/Sketch'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import type { Drawing } from '../../party/drawing'
import type { BoardProps } from '../../views'
import { MOODS, PENS, type Public } from './engine'
import { Mayor, Mood, SLAB, Square } from './Square'

const heavy: CSSProperties = { fontFamily: 'var(--font-display)', fontWeight: 700 }
const sign: CSSProperties = { background: '#23262ef2', color: '#f7f4ea', borderRadius: 20 }
const Slab = ({ base, add, size, label = 'A chalk drawing', lit }: { base: Drawing; add?: Drawing; size: number | string; label?: string; lit?: boolean }) => (
  <svg viewBox="0 0 1000 1000" role="img" aria-label={label} style={{ width: size, display: 'block', background: SLAB, borderRadius: 16, boxShadow: lit ? '0 0 0 10px #ffd84d, 0 8px 20px #0006' : '0 0 0 5px #2c303a, 0 8px 16px #0005' }}><Ink drawing={base} pens={PENS} />{add && <Ink drawing={add} pens={PENS} />}</svg>
)
export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const title = { draw: 'Make it better!', vote: 'Which one stays?', tap: 'A tie! Tap!', result: 'This one stays', title: 'What is it called?', pick: 'Which title suits it?', unveil: b.title ?? '', wishes: 'The mayor has three wishes', judge: 'Which one is the best?', reveal: 'The finished square' }[b.phase]
  const waits = !['result', 'unveil', 'reveal'].includes(b.phase)
  const match = b.sides.length > 0
  const named = [...b.titles].sort((x, y) => y.votes - x.votes)
  const n = b.finals.length
  const cols = n > 4 ? 4 : Math.max(1, n)
  const size = n > 4 ? 300 : Math.min(430, 1300 / cols - 24)
  const top = b.finals.reduce((m, f) => Math.max(m, f.votes), 0)
  return (
    <Stage label={title} style={{ color: '#23262e' }}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0, borderRadius: 24 }} aria-hidden="true"><Square /></svg>
      <div style={{ ...sign, position: 'absolute', left: 180, right: 180, top: 16, height: 104, padding: '8px 160px 8px 50px' }}><Fit max={62} style={{ height: '100%', ...heavy }}>{title}</Fit><Seconds clock={waits ? clock : null} style={{ position: 'absolute', right: 20, top: 18, background: '#ffd84d', color: '#23262e', borderRadius: 50, padding: '12px 22px', font: '700 42px/1 var(--font-display)' }} /></div>
      {match && b.sides.map((s, i) => { const lit = b.winner === i; return (
        <div key={i} style={{ position: 'absolute', left: i ? 714 : 86, top: 146, width: 600, opacity: b.winner !== null && !lit ? 0.6 : 1, transition: 'opacity .4s' }}>
          <Slab base={b.base} add={s.add} size="100%" lit={lit} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 14 }}>
            <Tag id={s.by} players={players} size={54} style={{ flexShrink: 1, minWidth: 0 }} />
            {b.phase === 'result' || b.phase === 'tap' ? <b style={{ ...sign, padding: '8px 18px', fontSize: 34, whiteSpace: 'nowrap' }}>{b.phase === 'tap' ? \`\${s.taps} taps\` : \`\${s.votes} \${s.votes === 1 ? 'vote' : 'votes'}: +\${s.gained}\`}</b>
              : null}
          </div>
          <div style={{ ...sign, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', padding: '8px 10px', marginTop: 12 }}>{MOODS.map((m, k) => <span key={m} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: s.moods[k] ? 1 : 0.35, borderRadius: 14, background: b.mayor === k ? '#ffd84d' : undefined, color: b.mayor === k ? '#23262e' : undefined }}><span key={s.moods[k]} className={s.moods[k] ? 'pop' : ''}><Mood mood={m} size={48} /></span><b style={{ fontSize: 28 }}>{s.moods[k]}</b></span>)}</div>
        </div>) })}
      {b.phase === 'result' && b.mayor !== null && <div style={{ position: 'absolute', left: 86, right: 86, bottom: 12, height: 64, display: 'flex', justifyContent: 'center' }}><b style={{ ...sign, display: 'flex', alignItems: 'center', gap: 14, padding: '4px 28px', fontSize: 30 }}>The mayor’s favourite is <Mood mood={MOODS[b.mayor]!} size={46} />, for +{b.sides[0]!.bonus} and +{b.sides[1]!.bonus}</b></div>}
      {(b.phase === 'title' || b.phase === 'wishes') && <>
        <div style={{ position: 'absolute', left: 90, top: 156 }}><Slab base={b.base} size={640} /></div>
        <svg viewBox="-100 -125 200 262" style={{ position: 'absolute', left: 900, top: 150, height: b.phase === 'title' ? 400 : 250, width: b.phase === 'title' ? 306 : 190 }} aria-hidden="true"><Mayor /></svg>
        <div style={{ ...sign, position: 'absolute', left: 780, right: 60, top: b.phase === 'title' ? 560 : 410, height: b.phase === 'title' ? 236 : 386, padding: '18px 26px' }}>{b.phase === 'title' ? <Fit max={46} style={{ height: '100%', fontWeight: 700 }}>The picture is finished. It only needs a name.</Fit> : <div style={{ height: '100%', display: 'grid', gridTemplateRows: 'repeat(3, 1fr)' }}>{b.wishes.map((w, i) => <Fit key={w} max={50} style={{ fontWeight: 700, color: PENS[i + 1] }}>{w}</Fit>)}</div>}</div>
      </>}
      {(b.phase === 'pick' || b.phase === 'unveil') && <>
        <div style={{ position: 'absolute', left: 70, top: 156 }}><Slab base={b.base} size={640} /></div>
        <div style={{ position: 'absolute', left: 750, right: 50, top: 150, bottom: 170, display: 'grid', gridAutoRows: \`minmax(0, \${b.titles.length > 5 ? 78 : 110}px)\`, gap: 10, alignContent: 'center' }}>
          {(b.phase === 'unveil' ? named : b.titles).map((t, i) => <div key={t.text + i} style={{ ...sign, padding: '6px 20px', display: 'grid', gridTemplateColumns: t.by ? '1fr 260px' : '1fr', gap: 12, alignItems: 'center', ...(b.phase === 'unveil' && i === 0 ? { background: '#ffd84d', color: '#23262e' } : {}) }}><Fit max={38} style={{ height: '100%', fontWeight: 700 }}>{t.text}</Fit>{t.by && <span style={{ display: 'grid', justifyItems: 'end', gap: 2, fontSize: 26, fontWeight: 700 }}><Tag id={t.by} players={players} size={34} /><span>{t.votes} {t.votes === 1 ? 'vote' : 'votes'}: +{t.paid}</span></span>}</div>)}
        </div>
      </>}
      {n > 0 && <div style={{ position: 'absolute', left: 40, right: 40, top: 140, bottom: b.phase === 'judge' ? 120 : 20, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', gap: '16px 24px' }}>{b.finals.map((f, i) => <div key={i} style={{ width: size, position: 'relative' }}><Slab base={b.base} add={f.add} size={size} lit={b.phase === 'reveal' && !!top && f.votes === top} />
        {f.by ? <div style={{ display: 'grid', justifyItems: 'center', gap: 4, marginTop: n > 4 ? -46 : 12, position: 'relative' }}><Tag id={f.by} players={players} size={42} extra={\`+\${f.paid.toLocaleString('en-US')}\`} /></div> : <b style={{ position: 'absolute', left: 10, top: 10, background: '#ffd84d', borderRadius: 30, minWidth: 54, textAlign: 'center', padding: '4px 10px', font: '700 36px/1.2 var(--font-display)' }}>{i + 1}</b>}</div>)}</div>}
      {b.phase === 'reveal' && !n && <div style={{ position: 'absolute', left: 380, top: 156 }}><Slab base={b.base} size={640} /></div>}
      {b.phase === 'vote' && <Crowd ids={b.order.filter((id) => !b.sides.some((s) => s.by === id))} done={b.done} players={players} size={60} style={{ position: 'absolute', left: 60, right: 60, bottom: 14 }} />}
      {['title', 'pick', 'wishes', 'judge'].includes(b.phase) && <Crowd ids={b.order} done={b.done} players={players} size={b.phase === 'judge' ? 80 : 104} style={{ position: 'absolute', left: 60, right: 60, bottom: 20 }} />}
    </Stage>
  )
}
`;export{e as default};