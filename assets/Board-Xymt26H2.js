var e=`import { Crowd, Fit, Stage, Tag } from '../../party/Stage'
import { type BoardProps } from '../../views'
import { FLOOR, STAKE, type Public } from './engine'
import { Slice } from './Meat'

export function Board({ board: b, players }: BoardProps<Public>) {
  const wait = b.phase === 'ready' || b.phase === 'break'
  const part = (b.stake - FLOOR) / (STAKE - FLOOR)
  return (
    <Stage label={b.text ?? 'Get ready'} style={{ color: '#fff' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 92, borderRadius: '18px 18px 0 0', background: 'repeating-linear-gradient(90deg, #fff6e2 0 100px, #d6453f 100px 200px)', boxShadow: '0 10px 14px #0007', clipPath: 'polygon(0 0, 100% 0, 100% 80%, 0 80%)' }} />
      {wait && <div style={{ position: 'absolute', inset: '110px 0 0', display: 'grid', justifyItems: 'center', alignContent: 'center', gap: 34 }}><svg viewBox="-100 -100 200 200" className="pop" style={{ height: 420 }}><Slice face /></svg><h2 style={{ fontSize: 86 }}>{b.phase === 'ready' ? 'Hands on the counter!' : \`Round \${b.round}\`}</h2>{b.phase === 'ready' ? <Crowd ids={b.order} done={b.done} players={players} /> : <p style={{ fontSize: 44 }}>Same deli, fresh lies.</p>}</div>}
      {b.text && (
        <>
          <div key={\`\${b.round}-\${b.number}\`} className="land" style={{ position: 'absolute', left: 60, right: 60, top: 130, height: 400, borderRadius: 28, background: '#fffaf0', color: '#2d1114', boxShadow: '0 18px 0 #d9c7a4, 0 30px 34px #0009', padding: '26px 60px 64px' }}><Fit max={92} style={{ height: '100%', fontWeight: 700 }}>{b.text}</Fit></div>
          {b.end && <div className="pop" style={{ position: 'absolute', left: 0, right: 0, top: 480, display: 'grid', placeItems: 'center' }}><div style={{ rotate: '-4deg', borderRadius: 20, padding: '12px 54px 4px', background: b.end.truth ? '#2d7a4f' : '#d6453f', boxShadow: '0 0 0 9px #fffaf0, 0 16px 24px #000a', font: '600 86px/1.1 var(--font-display)' }}>{b.end.truth ? 'True!' : 'Baloney!'}</div></div>}
          {b.phase === 'ask' && (
            <div style={{ position: 'absolute', left: 60, right: 60, top: 590, display: 'grid', gap: 40 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
                {/* The sausage gets shorter as the stake falls. */}
                <div style={{ flex: 1, height: 104, borderRadius: 60, background: '#1f090c', padding: 12 }}><div style={{ height: '100%', width: \`\${12 + part * 88}%\`, borderRadius: 50, background: 'linear-gradient(180deg, #f7b3b3, #e8707a 40%, #b9444f)', transition: 'width .5s' }} /></div>
                <span style={{ width: 330, textAlign: 'right', font: '600 100px/1 var(--font-display)', color: '#ffd667', whiteSpace: 'nowrap' }}>{b.stake.toLocaleString('en-US')}</span>
              </div>
              <Crowd ids={b.order} done={b.done} players={players} size={110} />
            </div>
          )}
          {b.end && (
            <div style={{ position: 'absolute', inset: '640px 40px 0', display: 'grid', alignContent: 'start', gap: 26 }}>
              <Fit max={40} style={{ height: 110 }}>{b.end.why}</Fit>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 18px', justifyContent: 'center' }}>{b.end.answers.map((a) => { const g = b.end!.gained[a.by] ?? 0; return <Tag key={a.by} id={a.by} players={players} size={58} extra={<b style={{ color: g > 0 ? '#ffd667' : '#ff9a90', whiteSpace: 'nowrap' }}>{g > 0 ? '+' : '−'}{Math.abs(g).toLocaleString('en-US')}{b.end!.fastest === a.by ? ' first' : ''}</b>} /> })}{b.end.answers.length === 0 && <p style={{ fontSize: 40 }}>Nobody dared to answer.</p>}</div>
            </div>
          )}
        </>
      )}
    </Stage>
  )
}
`;export{e as default};