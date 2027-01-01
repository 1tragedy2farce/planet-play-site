var e=`import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { Flip, Sketch } from '../../party/Sketch'
import { findPlayer, type BoardProps } from '../../views'
import { CHARCOAL, SPEEDS, type Public } from './engine'
import { Frame, Plaque } from './Frame'

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const pens = (id: string) => [CHARCOAL, b.tints[id] ?? '#d0402b', b.thirds[id] ?? '#1f6fb2']
  const wall = b.phase === 'portrait' || b.phase === 'draw' || b.phase === 'scores'
  const title = b.phase === 'portrait' ? 'Draw yourself' : b.phase === 'draw' ? \`Round \${b.round}: draw your phrase\` : b.phase === 'scores' ? 'The jury has met' : b.phase === 'title' ? 'What is it called?' : b.phase === 'pick' ? 'Which title is real?' : 'And the title is…'
  const now = b.bluff?.open.at(-1)
  return (
    <Stage label={title} style={{ color: '#fbeedd' }}>
      {/* picture rail and lights */}
      <div style={{ position: 'absolute', inset: '0 0 auto', height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><h2 style={{ fontSize: 58, lineHeight: 1 }}>{title}</h2></div>
      <Seconds clock={clock} style={{ position: 'absolute', right: 14, top: 8, width: 92, height: 92, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#fdf7e6', color: '#5b1e2a', boxShadow: '0 0 0 9px #c79a3e, 0 8px 14px #0008', font: '700 36px/1 var(--font-display)' }} />
      <div style={{ position: 'absolute', inset: '104px 0 auto', height: 10, background: 'linear-gradient(#d9ac52, #7a551c)', borderRadius: 5 }} />

      {wall && (
        <div style={{ position: 'absolute', inset: '150px 0 0', display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: b.order.length > 6 ? '26px 40px' : '34px 60px' }}>
          {b.order.map((id, i) => {
            const size = b.order.length > 6 ? 268 : b.order.length > 4 ? 300 : b.order.length > 3 ? 320 : 390
            const done = b.done.includes(id)
            const p = findPlayer(players, id)
            return (
              <div key={id} style={{ width: size + 14, textAlign: 'center', transform: \`rotate(\${[-1.2, 0.8, -0.5, 1.4][i % 4]}deg)\` }}>
                <Frame size={size}>
                  {b.portraits[id] ? <Sketch drawing={b.portraits[id]} pens={pens(id)} className="h-full w-full" label={\`Portrait of \${p.name}\`} /> : <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#b7a88c', font: '600 48px/1 var(--font-body)' }}>{done ? 'Shy' : '…'}</div>}
                  {b.phase === 'draw' && done && <span className="pop" style={{ position: 'absolute', right: -18, bottom: -12, background: '#c8322b', color: '#fff', borderRadius: 8, padding: '5px 14px', font: '700 28px/1.2 var(--font-body)', transform: 'rotate(-8deg)' }}>Done</span>}
                </Frame>
                <div style={{ marginTop: 8, display: 'flex', justifyContent: 'center' }}><Tag id={id} players={players} size={46} /></div>
              </div>
            )
          })}
        </div>
      )}

      {b.piece && (
        <>
          <div key={b.piece.number} className="rise" style={{ position: 'absolute', left: 14, top: 158 }}><Frame size={b.phase === 'title' ? 700 : 600}><Flip frames={b.piece.second ? [b.piece.drawing, b.piece.second] : [b.piece.drawing]} every={SPEEDS[b.piece.speed]!} pens={pens(b.piece.artist)} className="h-full w-full" label={\`Drawing by \${name(b.piece.artist)}\`} /></Frame></div>
          <div style={{ position: 'absolute', left: 14, top: b.phase === 'title' ? 878 : 782, width: b.phase === 'title' ? 700 : 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontSize: 30 }}><span style={{ color: '#e6c9bb' }}>Drawn by</span><Tag id={b.piece.artist} players={players} size={62} /></div>
        </>
      )}
      {b.phase === 'title' && (
        <div style={{ position: 'absolute', left: 760, right: 0, top: 190, height: 640, display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 54, textAlign: 'center' }}>
          <Plaque style={{ width: 480, padding: '44px 24px', fontSize: 96, lineHeight: 1 }}>?</Plaque>
          <p style={{ fontSize: 38, lineHeight: 1.3, maxWidth: 560 }}>{b.friends ? 'Write a title with somebody’s name in it.' : 'Write a title that could be the real one.'}</p>
          <Crowd ids={b.order.filter((id) => id !== b.piece!.artist)} done={b.done} players={players} size={b.order.length > 6 ? 68 : 84} />
        </div>
      )}
      {b.bluff && (
        <div style={{ position: 'absolute', left: 650, right: 0, top: 146, bottom: b.phase === 'pick' ? 130 : 10, display: 'grid', gridAutoRows: '1fr', gap: 12 }}>
          {b.bluff.options.map((o, i) => {
            const open = b.bluff!.open.find((x) => x.option === i)
            const lit = now?.option === i
            return (
              <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, padding: '6px 20px', borderRadius: 10, minHeight: 0, transition: 'all .4s', opacity: b.phase === 'reveal' && !open ? 0.45 : 1, transform: lit ? 'scale(1.02)' : undefined, background: open?.truth ? 'linear-gradient(170deg, #f7e3a6, #c89a44)' : '#fdf7e6', color: '#2f1b14', boxShadow: lit ? '0 0 0 6px #fff, 0 10px 24px #0009' : '0 5px 10px #0007' }}>
                <Fit max={44} style={{ flex: 1, height: '100%', fontWeight: 600, textDecoration: open && !open.truth ? 'line-through 4px #c8322b' : undefined }}>{o.text}</Fit>
                {open && <div className="fade" style={{ display: 'grid', gap: 3, justifyItems: 'end', maxWidth: 330, fontSize: 24 }}>
                  <span style={{ fontWeight: 800, color: open.truth ? '#5b1e2a' : '#a3281f' }}>{open.truth ? 'The real title' : open.house ? 'By the gallery' : \`By \${open.by.map(name).join(' and ')}\`}</span>
                  {open.pickers.length > 0 && <Crowd ids={open.pickers} done={open.pickers} players={players} size={40} style={{ gap: 5, transform: 'translateY(6px)' }} />}
                </div>}
              </div>
            )
          })}
        </div>
      )}
      {b.phase === 'pick' && <Crowd ids={b.order.filter((id) => id !== b.piece!.artist)} done={b.done} players={players} size={78} style={{ position: 'absolute', left: 650, right: 0, bottom: 8 }} />}
      {b.phase === 'reveal' && Object.keys(b.gained).length > 0 && (
        <div style={{ position: 'absolute', left: 14, width: 610, bottom: 6, display: 'flex', flexWrap: 'wrap', gap: '8px 10px', justifyContent: 'center' }}>{b.order.filter((id) => b.gained[id]).map((id) => <Tag key={id} id={id} players={players} size={40} extra={<b style={{ color: '#ffd76a' }}>+{b.gained[id]!.toLocaleString('en-US')}{b.bold.includes(id) ? ' ×2' : ''}</b>} />)}</div>
      )}
    </Stage>
  )
}
`;export{e as default};