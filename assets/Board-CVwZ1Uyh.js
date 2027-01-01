var e=`import type { CSSProperties, ReactNode } from 'react'
import { Avatar } from '../../../ui/avatars'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { Magnets, sizeFor } from './Magnets'

const note: CSSProperties = { background: '#fff3a8', color: '#24383d', boxShadow: '0 10px 18px #0004', font: '700 36px/1.1 var(--font-display)' }
/** The fridge door. */
const Door = ({ children, seam = 0 }: { children: ReactNode; seam?: number }) => (
  <div style={{ position: 'absolute', inset: '0 0 0 0', borderRadius: 44, background: 'linear-gradient(100deg, #a9dfd1, #8fd0c0 30%, #82c4b4)', boxShadow: 'inset 0 0 0 8px #24383d, inset -26px 0 0 8px #6fb0a1, inset 24px 14px 0 8px #c6ede2' }}>
    {seam > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: seam, height: 10, background: '#24383d' }} />}
    <div style={{ position: 'absolute', left: 30, top: (seam || 60) + 40, width: 24, height: 240, borderRadius: 14, background: 'linear-gradient(90deg, #f3f5f4, #9fb0b2)', boxShadow: '0 0 0 6px #24383d' }} />{children}
  </div>
)
const Pin = ({ colour = '#f2604c', style }: { colour?: string; style?: CSSProperties }) => <span style={{ position: 'absolute', left: '50%', top: -16, width: 34, height: 34, marginLeft: -17, borderRadius: '50%', background: \`radial-gradient(circle at 35% 30%, #fff8, transparent 40%), \${colour}\`, boxShadow: '0 5px 8px #0006', ...style }} />

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const end = b.phase === 'result' || b.phase === 'final'
  const two = b.phase === 'show' || b.phase === 'vote' || b.phase === 'result'
  const many = b.phase === 'ballot' || b.phase === 'final'
  const busy = b.phase === 'ice' || b.phase === 'build' || b.phase === 'break'
  const [title, text] = b.phase === 'ice' ? ['Break the ice', 'Whole sentences, please. Somebody will need your words.'] : b.phase === 'build' ? [b.round === 3 ? 'One last question' : b.round === 2 ? 'Welcome to the office' : 'The job interview', b.question ?? 'Answer with the magnets on your fridge.'] : b.round === 3 ? ['One last question', 'Finish a statement about yourself.'] : ['Round 2', 'Life at the office, for double points.']
  const count = b.entries.length
  const cols = count > 4 ? 2 : 1
  const rows = Math.ceil(count / cols)
  return (
    <Stage label={b.question ?? title!}>
      <Door seam={busy ? 380 : 0}>
        {busy && (
          <>
            <div className="pop" style={{ ...note, position: 'absolute', left: 200, right: 200, top: 50, height: 280, padding: '34px 40px', transform: 'rotate(-1deg)', textAlign: 'center', display: 'grid', alignContent: 'center', gap: 18 }}><Pin /><h2 style={{ font: '700 63px/1 var(--font-display)' }}>{title}</h2><p style={{ font: '700 36px/1.2 var(--font-body)' }}>{text}</p></div>
            {b.phase !== 'break' && <Crowd ids={b.order} done={b.done} players={players} size={b.order.length > 6 ? 112 : 130} style={{ position: 'absolute', left: 60, right: 20, top: 500 }} />}
            <Magnets size={46} tiles={(b.phase === 'ice' ? ['who', 'ate', 'my', 'lovely', 'sandwich', '?'] : ['please', 'hire', 'a', 'very', 'clean', 'person', '!']).map((t) => ({ text: t, by: null }))} style={{ position: 'absolute', left: 160, right: 160, top: 740 }} />
            <Seconds clock={clock} style={{ position: 'absolute', right: 60, top: 44, width: 110, height: 110, display: 'grid', placeItems: 'center', borderRadius: '50%', background: '#f2604c', color: '#fffef8', font: '700 36px/1 var(--font-display)', boxShadow: '0 8px 14px #0005' }} />
          </>
        )}
        {!busy && b.question && (
          <div key={b.question} style={{ ...note, position: 'absolute', left: 150, right: 150, top: 34, height: 142, padding: '20px 30px', transform: 'rotate(-.6deg)' }}><Pin /><Fit max={64} style={{ height: '100%' }}>{b.round === 3 ? \`\${b.question.replace(/:$/, '')}…\` : b.question}</Fit></div>
        )}
        {two && b.entries.map((e, i) => {
          const won = end && e.points > b.entries[1 - i]!.points
          return (
            <div key={i} style={{ position: 'absolute', left: 90, right: 50, top: 200 + i * 390, height: 376, borderRadius: 24, background: won ? '#f7c94866' : i ? '#ffffff2e' : '#ffffff2e', boxShadow: \`inset 0 0 0 5px \${won ? '#f7c948' : '#ffffff55'}\`, animationDelay: \`\${i * 2.500}s\` }} className={b.phase === 'show' ? 'rise' : ''}>
              {e.tiles ? <Magnets tiles={e.tiles} players={end ? players : undefined} size={sizeFor(e.tiles, 1150, end ? 250 : 320, 74)} style={{ position: 'absolute', left: 30, right: 30, top: 14, bottom: end ? 100 : 14 }} /> : <p style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 46, fontWeight: 700, color: '#24383d' }}>Left the room without a word</p>}
              {end && e.by && <div className="pop" style={{ position: 'absolute', left: 30, right: 30, bottom: 16, display: 'flex', alignItems: 'center', gap: 16 }}><Tag id={e.by} players={players} size={60} extra={<b style={{ color: '#f7c948' }}>+{e.points.toLocaleString('en-US')}</b>} />{e.mixed && <span style={{ background: '#24383d', color: '#fffef8', borderRadius: 10, padding: '8px 16px', fontSize: 27, fontWeight: 700 }}>Good mix</span>}<span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>{e.votes!.map((v) => <span key={v} style={{ width: 62 }}><Avatar avatar={findPlayer(players, v).avatar} colour={findPlayer(players, v).colour} className="w-full" /></span>)}</span></div>}
            </div>
          )
        })}
        {b.phase === 'vote' && <Seconds clock={clock} style={{ position: 'absolute', right: 36, top: 44, width: 104, height: 104, display: 'grid', placeItems: 'center', borderRadius: '50%', background: '#f2604c', color: '#fffef8', font: '700 35px/1 var(--font-display)', boxShadow: '0 8px 14px #0005' }} />}
        {b.phase === 'parade' && b.entries[0]?.tiles && <div key={b.number} className="pop" style={{ position: 'absolute', left: 90, right: 60, top: 230, bottom: 60, display: 'grid' }}><Magnets tiles={b.entries[0].tiles} size={sizeFor(b.entries[0].tiles, 1180, 640, 100)} /></div>}
        {many && (
          <div style={{ position: 'absolute', left: 90, right: 50, top: 200, bottom: b.phase === 'ballot' ? 130 : 30, display: 'grid', gridTemplateColumns: \`repeat(\${cols}, minmax(0, 1fr))\`, gridTemplateRows: \`repeat(\${rows}, minmax(0, 1fr))\`, gap: 14 }}>
            {b.entries.map((e, i) => { const h = (b.phase === 'ballot' ? 670 : 770) / rows - 14 - (end ? 64 : 12); return (
              <div key={i} style={{ position: 'relative', borderRadius: 18, background: '#ffffff2e', boxShadow: 'inset 0 0 0 4px #ffffff55' }}><Magnets tiles={e.tiles ?? []} players={end ? players : undefined} size={sizeFor(e.tiles ?? [], 1240 / cols - 30, h, 50)} style={{ position: 'absolute', left: 14, right: 14, top: 4, bottom: end ? 60 : 4 }} />{end && e.by && <div className="pop" style={{ position: 'absolute', left: 12, right: 12, bottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}><Tag id={e.by} players={players} size={44} extra={<b style={{ color: '#f7c948' }}>+{e.points.toLocaleString('en-US')}</b>} style={{ minWidth: 0 }} /><span style={{ marginLeft: 'auto', display: 'flex', flexShrink: 0 }}>{e.votes!.map((v, j) => <span key={v} style={{ width: 40, marginLeft: j ? -8 : 0 }}><Avatar avatar={findPlayer(players, v).avatar} colour={findPlayer(players, v).colour} className="w-full" badge={false} /></span>)}</span></div>}</div>) })}
          </div>
        )}
        {b.phase === 'ballot' && <Crowd ids={b.order} done={b.done} players={players} size={78} style={{ position: 'absolute', left: 90, right: 50, bottom: 24 }} />}
      </Door>
    </Stage>
  )
}
`;export{e as default};