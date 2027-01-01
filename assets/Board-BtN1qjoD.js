var e=`import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { Baseball } from './Ballgame'
import { CALLS, FAR, type Call, type Public } from './engine'

const LED = { fontFamily: 'var(--font-display)', color: '#ffd45e', textShadow: '0 0 18px #ffb32d88' }
const panel = { background: 'linear-gradient(180deg, #0c2b1c, #081d13)', border: '6px solid #f3ead2', borderRadius: 16, boxShadow: '0 12px 22px #0008' }
const NAMES: Record<Call, string> = { 'much-lower': 'Much lower', lower: 'Lower', higher: 'Higher', 'much-higher': 'Much higher' }

/** The wall of the field as a scale from 0 to 100. */
function Wall({ guess, answer }: { guess: number | null; answer: number | null }) {
  const x = (n: number) => 60 + n * 12
  return (
    <svg viewBox="0 0 1320 270" style={{ width: '100%' }} role="img" aria-label={\`Guess \${guess ?? 'not made'}\${answer === null ? '' : \`, answer \${answer}\`}\`}>
      {guess !== null && <g><rect x={x(0)} y="118" width={Math.max(0, x(Math.max(0, guess - FAR)) - x(0))} height="66" fill="#2c6fae" /><rect x={x(Math.max(0, guess - FAR))} y="118" width={x(guess) - x(Math.max(0, guess - FAR))} height="66" fill="#5aa0d6" /><rect x={x(guess)} y="118" width={x(Math.min(100, guess + FAR)) - x(guess)} height="66" fill="#ee8d5b" /><rect x={x(Math.min(100, guess + FAR))} y="118" width={Math.max(0, x(100) - x(Math.min(100, guess + FAR)))} height="66" fill="#c4452f" /></g>}
      <rect x="60" y="118" width="1200" height="66" fill={guess === null ? '#1c5538' : 'none'} stroke="#f3ead2" strokeWidth="6" />
      {Array.from({ length: 11 }, (_, i) => <g key={i}><path d={\`M\${x(i * 10)} 184v16\`} stroke="#f3ead2" strokeWidth="5" /><text x={x(i * 10)} y="236" textAnchor="middle" fontSize="32" fontWeight="700" fill="#f3ead2">{i * 10}</text></g>)}
      {guess !== null && <g transform={\`translate(\${x(guess)} 0)\`}><path d="M0 118L-20 88H20Z" fill="#f3ead2" /><rect x="-64" y="18" width="128" height="72" rx="10" fill="#f3ead2" /><text y="67" textAnchor="middle" fontWeight="600" fontSize="36" fontFamily="var(--font-display)" fill="#14301f">{guess}%</text></g>}
      {answer !== null && <g className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform={\`translate(\${x(answer)} 151) scale(.5)\`}><Baseball /></g></g>}
    </svg>
  )
}

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const name = findPlayer(players, b.batter).name
  if (b.final) {
    const rows = b.final.rows
    return (
      <Stage label={b.final.ask} style={{ color: '#fff' }}>
        <div style={{ ...panel, position: 'absolute', inset: '0 0 auto', height: 180, padding: '14px 130px 14px 40px' }}><div style={{ fontSize: 28, color: '#c9dcc0' }}>Everybody: pick the top three</div><Fit max={56} style={{ height: 112, fontWeight: 700 }}>{b.final.ask}</Fit></div>
        <Seconds clock={b.phase === 'final' ? clock : null} style={{ ...LED, position: 'absolute', right: 34, top: 54, fontSize: 70 }} />
        {b.phase === 'final' ? (
          <>
            <div style={{ position: 'absolute', inset: '210px 0 170px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>{b.final.names.map((n) => <Fit key={n} max={46} style={{ ...panel, fontWeight: 700, padding: '10px 20px' }}>{n}</Fit>)}</div>
            <Crowd ids={b.order} done={b.done} players={players} style={{ position: 'absolute', left: 0, right: 0, bottom: 24 }} />
          </>
        ) : (
          <div style={{ position: 'absolute', inset: '200px 0 0', display: 'grid', gridTemplateRows: 'repeat(9, 1fr)', gap: 8 }}>
            {Array.from({ length: 9 }, (_, rank) => {
              const r = rows.find((x) => x.rank === rank)
              return (
                <div key={rank} style={{ display: 'flex', alignItems: 'center', gap: 20, borderRadius: 12, padding: '0 22px', background: r ? (rank < 3 ? '#a5362c' : '#0c2b1c') : '#0c2b1c80', boxShadow: \`inset 0 0 0 4px \${r && rank < 3 ? '#ffd45e' : '#f3ead255'}\` }}>
                  <span style={{ ...LED, width: 50, fontSize: 48 }}>{rank + 1}</span>
                  {r && <><span className="fade" style={{ flex: 1, fontSize: 38, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.name}</span><Crowd ids={r.pickers} done={r.pickers} players={players} size={46} style={{ gap: 6, transform: 'translateY(7px)' }} />{r.points > 0 && r.pickers.length > 0 && <b style={{ color: '#ffd45e' }}>+{r.points.toLocaleString('en-US')}</b>}<span style={{ minWidth: 220, textAlign: 'right' }}>{r.value.toLocaleString('en-US')} {b.final!.unit}</span></>}
                </div>
              )
            })}
          </div>
        )}
      </Stage>
    )
  }
  const called = Object.keys(b.calls).length > 0
  return (
    <Stage label={b.ask} style={{ color: '#fff' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 84, display: 'flex', alignItems: 'center', gap: 20 }}><span style={{ ...LED, fontSize: 46 }}>At bat</span><Tag id={b.batter} players={players} size={68} /><span style={{ flex: 1 }} />{b.answer !== null && b.gained[b.batter] !== undefined && <span className="pop" style={{ ...LED, fontSize: 46 }}>{b.gained[b.batter]! > 0 ? \`+\${b.gained[b.batter]!.toLocaleString('en-US')}\` : 'Strike!'}</span>}</div>
      <div style={{ ...panel, position: 'absolute', left: 0, right: 0, top: 100, height: 286, padding: '20px 40px' }}><Fit max={66} style={{ height: '100%', fontWeight: 700 }}>{b.ask}</Fit></div>
      <Seconds clock={b.phase === 'reveal' ? null : clock} style={{ ...LED, position: 'absolute', right: 10, top: 6, fontSize: 76 }} />
      <div style={{ position: 'absolute', left: 40, right: 40, top: 398 }}><Wall guess={b.guess} answer={b.answer} /></div>
      {b.phase === 'guess' && <p style={{ position: 'absolute', left: 60, right: 60, top: 740, textAlign: 'center', fontSize: 46 }}>{name} is swinging for a number. Shout your advice!</p>}
      {b.phase === 'call' && <><p style={{ position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontSize: 44 }}>Is the real number higher or lower than <b style={{ color: '#ffd45e' }}>{b.guess}%</b>?</p><Crowd ids={b.order.filter((id) => id !== b.batter)} done={b.done} players={players} size={100} style={{ position: 'absolute', left: 0, right: 0, bottom: 60 }} /></>}
      {b.phase === 'reveal' && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 676, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, height: 200 }}>
            {CALLS.map((c, i) => {
              const ids = Object.keys(b.calls).filter((id) => b.calls[id] === c)
              const gain = ids.length && b.answer !== null ? b.gained[ids[0]!] ?? 0 : 0
              return <div key={c} style={{ borderRadius: 14, background: ['#2c6fae', '#33749f', '#ad5a30', '#c4452f'][i], padding: 14, display: 'grid', alignContent: 'space-between', justifyItems: 'center', opacity: b.answer !== null && called && !gain ? 0.5 : 1, boxShadow: gain ? '0 0 0 7px #ffd45e' : undefined }}><b style={{ fontSize: 34 }}>{NAMES[c]}{gain ? \` +\${gain.toLocaleString('en-US')}\` : ''}</b><Crowd ids={ids} done={ids} players={players} size={ids.length > 4 ? 40 : 62} style={{ gap: 8, minHeight: 90, alignItems: 'center' }} /></div>
            })}
          </div>
          {b.answer !== null && <Fit className="rise" max={38} style={{ position: 'absolute', left: 20, right: 20, bottom: 4, height: 104 }}>{\`It is \${b.answer}%. \${b.why ?? ''}\`}</Fit>}
        </>
      )}
    </Stage>
  )
}
`;export{e as default};