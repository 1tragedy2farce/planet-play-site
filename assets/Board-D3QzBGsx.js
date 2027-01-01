var e=`import { useEffect, type CSSProperties } from 'react'
import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { hush, speak } from '../../party/speak'
import { Fit, Seconds, Stage } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { HOUSE, type Public } from './engine'
import { Bard, Field, Gregory, Hat } from './Field'

const scroll: CSSProperties = { background: 'linear-gradient(90deg, #ead2a4, #fdf1d3 8%, #fdf1d3 92%, #ead2a4)', color: '#38232c', borderRadius: 10, boxShadow: '0 14px 26px #1a0f2088', borderTop: '10px solid #b98b52', borderBottom: '10px solid #b98b52' }
const big: CSSProperties = { font: '700 60px/1.05 var(--font-display)', color: '#fff6e4', textShadow: '0 5px 14px #2a1636' }

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const d = b.duel
  const reciting = b.phase === 'recite'
  const now = d && reciting ? d.lines[d.bard]!.at(-1) : undefined
  // The device's own voice reads each line, one bard high and one low.
  useEffect(() => { if (now) speak(now, { pitch: d!.bard ? 0.65 : 1.250, rate: 0.95 }) }, [b.step, now])
  useEffect(() => hush, [])
  const face = (id: string) => (id === HOUSE ? <Gregory /> : <Avatar avatar={findPlayer(players, id).avatar} colour={findPlayer(players, id).colour} className="w-full" badge={false} />)
  const hue = (id: string) => (id === HOUSE ? '#6d5a75' : colourOf(findPlayer(players, id).colour).hex)
  return (
    <Stage label={now ?? (d ? \`\${d.names[0]} against \${d.names[1]}\` : 'Bards at dawn')}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0, borderRadius: 24 }} aria-hidden="true">
        <Field>{d && d.bards.map((id, i) => <g key={i} transform={\`translate(\${i ? 1180 : 220} 840) scale(\${i ? -1.150 : 1.150} 1.150)\`} opacity={reciting && d.bard !== i ? 0.75 : 1}><Bard coat={\`color-mix(in srgb, \${hue(id)} 62%, #2a1838)\`} away={b.phase === 'vote' || b.phase === 'result'} up={reciting ? d.bard === i : b.phase === 'stand'} /></g>)}</Field>
      </svg>
      {d?.bards.map((id, i) => (
        <div key={i}>
          <div className={reciting && d.bard === i ? 'bob' : ''} style={{ position: 'absolute', left: (i ? 1180 : 220) - 76, top: 500, width: 152 }}>{face(id)}<svg viewBox="-140 -100 240 130" width="240" style={{ position: 'absolute', left: i ? -30 : -58, top: -78, transform: i ? 'scaleX(-1)' : undefined, overflow: 'visible' }} aria-hidden="true"><Hat colour={\`color-mix(in srgb, \${hue(id)} 45%, #20142c)\`} /></svg></div>
          <div style={{ position: 'absolute', left: i ? 960 : 20, width: 420, top: 910, height: 68, display: 'flex', justifyContent: 'center' }}><Fit max={46} style={{ background: '#1f1729e0', color: '#fff6e4', borderRadius: 34, padding: '6px 30px', maxWidth: 420, height: '100%', fontFamily: 'var(--font-display)' }}>{d.names[i]!}</Fit></div>
        </div>
      ))}
      {b.phase === 'write' && (
        <>
          <div style={{ position: 'absolute', left: 60, right: 60, top: 40, textAlign: 'center' }}><h2 style={big}>Sharpen your quills</h2><p style={{ fontSize: 40, fontWeight: 700, color: '#fff6e4', marginTop: 14, textShadow: '0 3px 8px #2a1636' }}>{b.purse.toLocaleString('en-US')} gold for each duel</p></div>
          <div style={{ position: 'absolute', left: 50, right: 50, top: 250, bottom: 50, display: 'grid', gridTemplateColumns: b.order.length > 4 ? '1fr 1fr' : '1fr', gap: 22, alignContent: 'center', maxWidth: b.order.length > 4 ? undefined : 760, margin: '0 auto' }}>
            {b.order.map((id) => { const n = b.finished[id] ?? 0; return (
              <div key={id} style={{ ...scroll, borderTopWidth: 6, borderBottomWidth: 6, display: 'flex', alignItems: 'center', gap: 20, padding: '14px 26px' }}><span style={{ width: 92 }}><Avatar avatar={findPlayer(players, id).avatar} colour={findPlayer(players, id).colour} className="w-full" /></span><b style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', font: '700 29px/1.2 var(--font-display)' }}>{findPlayer(players, id).name}</b><span style={{ display: 'grid', gap: 9 }} role="img" aria-label={\`\${n} of 4 lines written\`}>{[0, 1, 2, 3].map((i) => <i key={i} style={{ display: 'block', width: i % 2 ? 150 : 170, height: 10, borderRadius: 5, background: i < n ? '#6b2d4e' : '#38232c26', transition: 'background .3s' }} />)}</span></div>) })}
          </div>
          <Seconds clock={clock} style={{ position: 'absolute', right: 30, top: 30, background: '#1f1729e0', borderRadius: 60, padding: '10px 26px', color: '#f6c56f', font: '700 40px/1 var(--font-display)' }} />
        </>
      )}
      {b.phase === 'break' && <div className="pop" style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}><h2 style={{ ...big, fontSize: 130 }}>Round {b.round}</h2><p style={{ fontSize: 46, fontWeight: 700, marginTop: 24, color: '#fff6e4', textShadow: '0 3px 8px #2a1636' }}>{b.purse.toLocaleString('en-US')} gold for each duel</p></div>}
      {b.phase === 'stand' && d && <div className="pop" style={{ position: 'absolute', left: 60, right: 60, top: 70, display: 'grid', gap: 18 }}><Fit max={96} style={{ height: 130, ...big }}>{d.names[0]}</Fit><p style={{ textAlign: 'center', fontSize: 40, fontWeight: 700, color: '#f6c56f' }}>against</p><Fit max={96} style={{ height: 130, ...big }}>{d.names[1]}</Fit></div>}
      {reciting && d && (
        <div style={{ ...scroll, position: 'absolute', left: 60, right: 60, top: 30, height: 396, padding: '18px 44px', display: 'grid', gridTemplateRows: 'repeat(4, minmax(0, 1fr))' }}>
          {d.lines[d.bard]!.map((text, i) => <Fit key={i} className="rise" max={50} style={{ fontFamily: 'var(--font-display)', opacity: i === d.lines[d.bard]!.length - 1 ? 1 : 0.6 }}>{text}</Fit>)}
        </div>
      )}
      {(b.phase === 'vote' || b.phase === 'result') && d && d.lines.map((lines, i) => {
        const won = d.gold && d.gold[i]! > d.gold[1 - i]!
        return <div key={i} style={{ ...scroll, position: 'absolute', left: i ? 710 : 30, width: 660, top: 24, height: 440, padding: '16px 28px', display: 'grid', gridTemplateRows: 'repeat(4, minmax(0, 1fr))', filter: d.gold && !won && d.gold[0] !== d.gold[1] ? 'brightness(.72)' : undefined }}>{lines.map((t, j) => <Fit key={j} max={38} style={{ fontFamily: 'var(--font-display)' }}>{t}</Fit>)}</div>
      })}
      {b.phase === 'vote' && d && <div style={{ position: 'absolute', left: 440, right: 440, top: 520, textAlign: 'center', display: 'grid', gap: 22, justifyItems: 'center' }}><h2 style={{ ...big, fontSize: 60 }}>Who won?</h2><Seconds clock={clock} style={{ background: '#1f1729e0', borderRadius: 60, padding: '10px 26px', color: '#f6c56f', font: '700 40px/1 var(--font-display)' }} /></div>}
      {b.phase === 'result' && d?.votes && [0, 1].map((i) => (
        <div key={i} className="pop" style={{ position: 'absolute', left: i ? 720 : 400, width: 280, top: 500, display: 'grid', justifyItems: 'center', gap: 16 }}>
          <b style={{ font: '700 45px/1 var(--font-display)', color: '#ffe3a6', background: '#1f1729e0', borderRadius: 50, padding: '12px 28px' }}>+{d.gold![i]!.toLocaleString('en-US')}</b>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>{d.votes![i]!.map((v) => <span key={v} style={{ width: 72 }}><Avatar avatar={findPlayer(players, v).avatar} colour={findPlayer(players, v).colour} className="w-full" /></span>)}</div>
        </div>
      ))}
      {reciting && d && [['Huzzah!', d.noise[d.bard]!.huzzah, '#3f6b63', 500], ['Fie!', d.noise[d.bard]!.fie, '#9c3047', 620]].map(([word, n, bg, top]) => !!n && <div key={word} style={{ position: 'absolute', left: 480, right: 480, top: top as number, display: 'flex', justifyContent: 'center' }}><span key={n} className="pop" style={{ background: bg as string, color: '#fff', borderRadius: 99, padding: '12px 34px', font: \`400 \${Math.min(80, 40 + Number(n) * 3)}px/1.1 var(--font-display)\`, boxShadow: '0 8px 18px #1a0f2088' }}>{word} {Number(n) > 1 ? \`×\${n}\` : ''}</span></div>)}
    </Stage>
  )
}
`;export{e as default};