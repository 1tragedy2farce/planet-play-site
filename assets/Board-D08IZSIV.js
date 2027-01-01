var e=`import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { Mic, Waves } from './Mic'
import { loadNoises } from './sounds'

loadNoises()

/** A big wooden radio: the scene is on the dial and the pairs of noises are its buttons. */
export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const producer = findPlayer(players, b.producer).name
  const live = b.phase === 'play'
  const say = b.phase === 'scene' ? \`\${producer} is choosing a scene\` : b.phase === 'mix' ? 'Pick two noises for this scene' : b.phase === 'judge' ? \`\${producer} is choosing the best\` : b.phase === 'winner' ? \`\${findPlayer(players, b.takes[b.winner!]!.by!).name} wins the scene!\` : 'Listen…'
  return (
    <Stage label={b.scene ?? say}>
      <div style={{ position: 'absolute', inset: '14px 0 0', borderRadius: '210px 210px 34px 34px', background: 'linear-gradient(175deg, #b9733c, #7c4520 45%, #4f290f)', boxShadow: 'inset 0 6px 0 #e0a468, inset 0 0 0 10px #5d3213, 0 18px 30px #0009' }} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 64, height: 360, borderRadius: '165px 165px 26px 26px', background: 'radial-gradient(120% 130% at 50% 100%, #ffe7ae, #f6c66c 55%, #c98228)', color: '#331704', boxShadow: 'inset 0 0 50px #7a3d0a, inset 0 0 0 9px #3a1c0a, 0 0 60px #ffbf5a55' }}>
        <svg viewBox="0 0 1280 360" style={{ position: 'absolute', inset: 0 }} aria-hidden="true">{Array.from({ length: 41 }, (_, i) => <path key={i} d={\`M\${140 + i * 25} 318v\${i % 5 ? -12 : -24}\`} stroke="#5a2a08" strokeWidth="4" />)}<path key={b.turn} className="rise" d={\`M\${190 + ((b.turn * 137) % 880)} 336v-62\`} stroke="#c8321f" strokeWidth="8" strokeLinecap="round" /></svg>
        <div style={{ position: 'absolute', left: 170, right: 170, top: 22, textAlign: 'center', fontSize: 32, fontWeight: 700 }}>{say}</div>
        <Fit max={86} style={{ position: 'absolute', left: 90, right: 90, top: 72, height: 210, fontFamily: 'var(--font-display)', fontWeight: 600 }}>{b.scene ?? 'Stand by'}</Fit>
      </div>
      <Seconds clock={live || b.phase === 'winner' ? null : clock} style={{ position: 'absolute', right: 78, top: 70, width: 96, height: 96, borderRadius: '50%', background: '#1b0d05', color: '#ffcf73', display: 'grid', placeItems: 'center', font: '600 40px/1 var(--font-display)', boxShadow: '0 0 0 8px #d9a45f' }} />
      {live && <div className="glow" style={{ position: 'absolute', right: 70, top: 86, padding: '12px 20px', borderRadius: 12, background: '#d9251c', color: '#fff', font: '800 32px/1 var(--font-body)', boxShadow: '0 0 40px #ff3b2f' }}>ON AIR</div>}
      <div style={{ position: 'absolute', left: 60, right: 60, top: 452, bottom: 40, borderRadius: 26, background: 'repeating-linear-gradient(90deg, #2a1508 0 10px, #3b1f0e 10px 20px)', boxShadow: 'inset 0 0 0 8px #d9a45f, inset 0 0 40px #000' }}>
        {b.phase === 'scene' || b.phase === 'mix' ? (
          <div style={{ height: '100%', display: 'grid', placeItems: 'center', alignContent: 'center', gap: 26 }}>
            <svg viewBox="-120 -110 240 280" style={{ height: 270 }} aria-hidden="true"><Mic /></svg>
            {b.phase === 'scene' ? <div style={{ display: 'flex', alignItems: 'center', gap: 18, color: '#ffe3ad' }}>Producer <Tag id={b.producer} players={players} size={68} /></div> : <Crowd ids={b.order.filter((id) => id !== b.producer)} done={b.done} players={players} size={94} />}
          </div>
        ) : (
          <div style={{ height: '100%', padding: 26, display: 'grid', gap: 14, gridTemplateColumns: b.takes.length > 4 ? '1fr 1fr' : '1fr', gridAutoRows: '1fr' }}>
            {b.takes.map((t, i) => {
              const on = b.onAir?.take === i
              const won = b.winner === i
              const heard = !!t.noises[0]
              return (
                <div key={i} style={{ minHeight: 0, display: 'flex', alignItems: 'center', gap: 16, borderRadius: 16, padding: '4px 20px', color: '#2b1406', background: won ? 'linear-gradient(#ffd774, #f0a52e)' : heard ? '#fbe6bd' : '#c9a878', opacity: b.phase === 'winner' && !won ? 0.45 : heard ? 1 : 0.55, boxShadow: on ? '0 0 0 7px #ff8a3d, 0 0 40px #ff8a3d' : 'inset 0 -6px 0 #0003', transition: 'all .3s' }}>
                  <span style={{ font: '600 42px/1 var(--font-display)' }}>{i + 1}</span>
                  <Fit max={38} style={{ flex: 1, height: '92%', fontWeight: 700 }}>{heard ? \`\${t.noises[0]}\${t.noises[1] ? \` + \${t.noises[1]}\` : ' …'}\` : '…'}</Fit>
                  {on && <Waves on={b.onAir!.noise < 2} colour="#c8451c" />}
                  {t.by && <Tag id={t.by} players={players} size={46} />}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Stage>
  )
}
`;export{e as default};