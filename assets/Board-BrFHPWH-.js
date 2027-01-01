var e=`import { colourOf } from '../../../shared/protocol'
import { mix } from '../../../ui/colour'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { LeafShape } from './Leaves'

/** Where the newest leaf sits and where older ones wind away to, as centre x, y and size. */
const SPOTS: [number, number, number][] = [[430, 700, 1], [960, 560, 0.86], [420, 440, 0.76], [900, 340, 0.68], [440, 232, 0.6], [860, 160, 0.54], [470, 84, 0.48], [830, 34, 0.42], [560, -30, 0.36]]

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const grower = findPlayer(players, b.grower).name
  const old = [...b.vine].reverse()
  const r = b.result
  return (
    <Stage label={\`The newest word is \${old[0]!.text}\`} style={{ color: '#fff' }}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 30, background: 'linear-gradient(180deg, #ffffff10, #00000026)', boxShadow: 'inset 0 0 0 8px #ffffff1c' }}>
        <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
          {[350, 700, 1050].map((x) => <path key={x} d={\`M\${x} 0V1000\`} stroke="#fff" strokeWidth="8" opacity=".07" />)}<path d="M0 480H1400" stroke="#fff" strokeWidth="8" opacity=".07" />
          <path d={\`M160 960C180 820 250 760 430 700S800 640 960 560S620 480 420 440S720 400 900 340S640 270 440 232S700 190 860 160S600 110 470 84S700 60 830 34\`} fill="none" stroke="#6bb35a" strokeWidth="18" strokeLinecap="round" />
          <path d="M160 960C180 820 250 760 430 700S800 640 960 560S620 480 420 440" fill="none" stroke="#a6dd84" strokeWidth="5" strokeLinecap="round" opacity=".7" />
          {[[250, 780, 60], [660, 640, -110], [700, 500, 60], [640, 390, -70], [640, 268, 50], [660, 188, -100]].map(([x, y, a], i) => <g key={i} transform={\`translate(\${x} \${y}) rotate(\${a}) scale(.42)\`}><LeafShape fill="#3b9160" /></g>)}
          <path d="M60 868H262L236 1000H86Z" fill="#c9643c" /><rect x="44" y="840" width="234" height="44" rx="9" fill="#dc7a4f" />
        </svg>
        {old.slice(0, SPOTS.length).map((leaf, i) => {
          const [x, y, k] = SPOTS[i]!
          const fill = leaf.by ? mix(colourOf(findPlayer(players, leaf.by).colour).hex, '#2f7d46', 0.62) : '#b98a3c'
          return (
            <div key={b.length - i} style={{ position: 'absolute', left: x - 260, top: y - 92, width: 520, height: 184, transform: \`scale(\${k}) rotate(\${i % 2 ? 2 : -2}deg)\`, transition: 'all .9s cubic-bezier(.3,.9,.4,1)', opacity: i > 6 ? 0.7 : 1 }}>
              <div className={i === 0 ? 'pop' : ''} style={{ width: '100%', height: '100%', padding: '18px 72px', background: fill, borderRadius: i % 2 ? '16% 84% 16% 84% / 50%' : '84% 16% 84% 16% / 50%', boxShadow: i === 0 ? '0 0 0 8px #f7dc78, 0 16px 24px #0007' : '0 10px 16px #0006' }}><Fit max={74} style={{ height: '100%', fontFamily: 'var(--font-display)', fontWeight: 600 }}>{leaf.text}</Fit></div>
            </div>
          )
        })}
      </div>
      {/* the potting bench */}
      <div style={{ position: 'absolute', right: 26, bottom: 26, width: 690, height: 268, borderRadius: 24, background: 'linear-gradient(170deg, #8a5a35, #553319)', boxShadow: 'inset 0 6px 0 #b57f4f, 0 14px 24px #0009', padding: '18px 26px', display: 'grid', alignContent: 'center', gap: 14, justifyItems: 'center' }}>
        {b.phase === 'grow' && <><Tag id={b.grower} players={players} size={74} /><p style={{ fontSize: 34, textAlign: 'center' }}>What goes with <b>“{old[0]!.text}”</b>?</p></>}
        {b.phase === 'vote' && <><Fit key={b.bud} max={76} className="pop" style={{ width: '100%', height: 110, fontFamily: 'var(--font-display)', fontWeight: 600, color: '#ffe9a0' }}>{\`\${old[0]!.text} → \${b.bud}\`}</Fit><p style={{ fontSize: 30 }}>From {grower}. Keep it or snip it?</p><Crowd ids={b.order.filter((id) => id !== b.grower)} done={b.done} players={players} size={56} /></>}
        {r && <><div className="pop" style={{ font: '600 49px/1 var(--font-display)', color: r.kept ? '#a6f08a' : '#ffa58a' }}>{r.kept ? 'It stays!' : 'Snip!'}</div><div style={{ display: 'flex', gap: 34, alignItems: 'center', fontSize: 32 }}><span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>Keep <Crowd ids={r.yes} done={r.yes} players={players} size={46} style={{ gap: 4 }} />{r.yes.length === 0 && '0'}</span><span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>Snip <Crowd ids={r.no} done={r.no} players={players} size={46} style={{ gap: 4 }} />{r.no.length === 0 && '0'}</span></div><p style={{ fontSize: 32 }}>{grower}: <b style={{ color: '#ffe9a0' }}>{r.points > 0 ? \`+\${r.points}\` : r.points === 0 ? '0' : \`−\${-r.points}\`}</b></p></>}
      </div>
      <Seconds clock={r ? null : clock} style={{ position: 'absolute', right: 26, bottom: 316, width: 96, height: 96, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#f7dc78', color: '#2b1a05', font: '600 35px/1 var(--font-display)', boxShadow: '0 8px 14px #0007' }} />
    </Stage>
  )
}
`;export{e as default};