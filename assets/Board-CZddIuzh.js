var e=`import type { CSSProperties } from 'react'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import type { BoardProps } from '../../views'
import { TEAMS, type Public } from './engine'
import { Bee, HEX, Meadow, Pot } from './Hive'

const dark: CSSProperties = { background: '#2a1906e8', color: '#fff6dc', borderRadius: 18 }
export const TINT = ['#7fd06a', '#d79bff']
export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const W = 284
  const six = b.cells.length === 6
  const spot = (i: number): [number, number] => { const row = six ? Math.floor(i / 3) : Math.floor(i / 4); const col = six ? i % 3 : i % 4; return [(six ? 180 : 30) + col * (W + 18) + (row ? (W + 18) / 2 : 0), 238 + row * 258] }
  const turn = b.phase === 'open' || b.phase === 'shown'
  return (
    <Stage label={b.ask} style={{ color: '#2a1906' }}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0, borderRadius: 24 }} aria-hidden="true"><Meadow /></svg>
      <div style={{ ...dark, position: 'absolute', left: 20, right: 20, top: 16, height: 190, padding: '12px 165px', display: 'grid', gridTemplateRows: '1.300fr 1fr' }}>
        <Fit max={64} style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>{b.ask}</Fit>
        <Fit max={42} style={{ fontWeight: 700, color: '#ffd24a' }}>{b.phase === 'rank' ? 'Pick your own top three' : b.phase === 'table' ? 'This is what the hive likes' : b.task}</Fit>
      </div>
      <Seconds clock={b.phase === 'rank' || b.phase === 'open' ? clock : null} style={{ position: 'absolute', right: 44, top: 40, background: '#ffc21f', color: '#2a1906', borderRadius: 50, padding: '14px 22px', font: '700 40px/1 var(--font-display)' }} />
      {b.cells.map((c, i) => {
        const [x, y] = spot(i)
        const open = c.place !== null
        const lit = b.last?.text === c.text
        return (
          <div key={c.text} className={lit && !b.last!.good ? 'shake' : ''} style={{ position: 'absolute', left: x, top: y, width: W, height: W * 1.120, transition: 'filter .3s', filter: lit ? \`drop-shadow(0 0 20px \${b.last!.good ? '#fff6c0' : '#ff3d2e'})\` : undefined, opacity: c.tried && !lit ? 0.55 : 1 }}>
            <svg viewBox="-5 -5 110 122" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true"><polygon points={HEX} fill={lit && !b.last!.good ? '#e2694a' : open ? (c.good || b.phase === 'table' ? '#ffb31a' : '#a8632a') : '#ffe08a'} stroke="#8a5410" strokeWidth="5" strokeLinejoin="round" />{!open && <path d="M14 34L48 15" stroke="#fff8dc" strokeWidth="4" strokeLinecap="round" />}</svg>
            <div style={{ position: 'absolute', left: '9%', right: '9%', top: open ? '48%' : '28%', height: open ? '30%' : '44%', color: open && !c.good && b.phase !== 'table' ? '#fff6dc' : undefined }}><Fit max={open ? 36 : 42} style={{ height: '100%', fontWeight: 700 }}>{c.text}</Fit></div>
            {open && <b className="pop" style={{ position: 'absolute', left: 0, right: 0, top: '15%', textAlign: 'center', font: '700 76px/1 var(--font-display)', color: c.good || b.phase === 'table' ? '#7a3c00' : '#ffe08a' }}>{c.place}</b>}
            {c.tried && <span style={{ position: 'absolute', left: 0, right: 0, bottom: '14%', textAlign: 'center', fontSize: 28, fontWeight: 700 }}>not yet</span>}
          </div>
        )
      })}
      {TEAMS.map((name, i) => (
        <div key={name} style={{ ...dark, position: 'absolute', [i ? 'right' : 'left']: 20, bottom: 16, width: 470, height: 146, padding: '10px 18px', boxShadow: turn && b.turn === i ? \`0 0 0 8px \${TINT[i]}\` : undefined,  }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><b style={{ font: '700 34px/1.1 var(--font-display)', color: TINT[i] }}>{name}</b><span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><svg viewBox="-44 -50 88 84" width="56"><Pot empty={!b.pots[i as 0 | 1]} /></svg><b style={{ font: '700 44px/1 var(--font-display)' }}>{b.pots[i as 0 | 1]}</b></span></div>
          <Crowd ids={b.order.filter((id) => b.side[id] === i)} done={b.phase === 'rank' || (b.phase === 'open' && b.turn === i) ? b.done : []} players={players} size={62} style={{ justifyContent: 'flex-start', marginTop: 12 }} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 500, width: 400, bottom: 16, height: 146, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
        {b.phase === 'shown' && b.last ? <b className="pop" style={{ ...dark, padding: '18px 24px', font: '700 38px/1.1 var(--font-display)', color: b.last.good ? '#ffd24a' : '#ff9d8a' }}>{b.last.good ? '+1 pot!' : '−1 pot'}</b>
          : b.phase === 'open' && b.scout ? <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}><span style={{ ...dark, padding: '4px 18px', fontSize: 26, fontWeight: 700 }}>If split, the scout decides</span><Tag id={b.scout} players={players} size={52} /></div>
            : <svg viewBox="-60 -62 120 100" width="150" className="bob" aria-hidden="true"><Bee /></svg>}
      </div>
    </Stage>
  )
}
`;export{e as default};