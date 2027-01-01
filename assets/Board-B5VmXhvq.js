var e=`import type { CSSProperties } from 'react'
import { Avatar } from '../../../ui/avatars'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import { Bones, Moth, Skull, Wardrobe } from './Bones'
import type { Public } from './engine'

/** A cardboard clothes label on a string. */
const label: CSSProperties = { background: '#f2e4cd', color: '#2b1a33', borderRadius: '14px 34px 34px 14px', boxShadow: '0 8px 14px #0006', position: 'relative' }
const Hole = () => <span style={{ position: 'absolute', left: 14, top: '50%', width: 20, height: 20, marginTop: -10, borderRadius: '50%', background: '#4b376e', boxShadow: 'inset 0 3px 4px #0008' }} />

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const now = b.bluff?.open.at(-1)
  const parts = b.text?.split('____') ?? []
  const t = b.tale
  const writing = b.phase === 'about' || b.phase === 'tales' || b.phase === 'break'
  const [title, text] = b.phase === 'about' ? ['What are you hiding?', 'Finish a sentence about yourself. The truth, please.'] : b.phase === 'tales' ? ['One truth, one lie', 'Write both about yourself.'] : ['Once more', 'Everything counts double.']
  const n = b.bluff?.options.length ?? 0
  const gains = b.order.filter((id) => b.gained[id])
  return (
    <Stage label={b.text ?? (t ? \`Which is true about \${name(b.about!)}?\` : title!)}>
      <svg viewBox="0 0 1400 1000" style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
        <rect y="930" width="1400" height="70" fill="#46302a" />
        <g transform={writing ? 'translate(530 50)' : 'translate(96 74) scale(.84 .96)'}><Wardrobe>
          <g transform="translate(230 296) scale(1.360)"><Bones wave={!writing} />{writing && <g transform="translate(0 -14)"><Skull /></g>}</g>
        </Wardrobe></g>
        <Moth x={writing ? 420 : 60} y={writing ? 860 : 60} r={-20} /><Moth x={writing ? 1060 : 560} y={writing ? 40 : 46} r={24} s={0.8} />
      </svg>
      {writing ? (
        <>
          <div className="pop" style={{ position: 'absolute', left: 10, width: 374, top: 70, display: 'grid', gap: 26 }}><Fit max={72} style={{ height: 300, color: '#f2e4cd', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{title!}</Fit><p style={{ fontSize: 38, fontWeight: 700, textAlign: 'center', color: '#f2e4cd' }}>{text}</p>{b.phase !== 'break' && <Seconds clock={clock} style={{ justifySelf: 'center', background: '#1d1328', color: '#f0bd78', borderRadius: 50, padding: '14px 30px', font: '700 48px/1 var(--font-display)' }} />}</div>
          {b.phase !== 'break' && <div style={{ position: 'absolute', right: 0, width: 262, top: 40, bottom: 80, display: 'grid', gridTemplateColumns: b.order.length > 4 ? '1fr 1fr' : '1fr', justifyItems: 'center', alignContent: 'center', gap: '34px 16px' }}>{b.order.map((id) => <Crowd key={id} ids={[id]} done={b.done} players={players} size={b.order.length > 4 ? 104 : 118} />)}</div>}
        </>
      ) : (
        <>
          {b.about && <div className="planet-bob" style={{ position: 'absolute', left: 206, top: 196, width: 168 }}><Avatar avatar={findPlayer(players, b.about).avatar} colour={findPlayer(players, b.about).colour} className="w-full" badge={false} /></div>}
          {b.about && <Fit max={42} style={{ position: 'absolute', left: 60, width: 456, bottom: 14, height: 56, background: '#1d1328', color: '#f2e4cd', borderRadius: 28, padding: '4px 20px', fontWeight: 800 }}>{name(b.about)}</Fit>}
          {b.text && <div style={{ ...label, position: 'absolute', left: 620, right: 30, top: 30, height: b.phase === 'lie' ? 420 : 190, padding: '20px 40px 20px 54px', transition: 'height .4s' }}><Hole /><Fit key={b.truth ?? ''} max={b.phase === 'lie' ? 72 : 46} style={{ height: '100%', fontWeight: 800 }}>{b.truth ? \`\${parts[0]}\${b.truth.toUpperCase()}\${parts[1]}\` : b.text.replace('____', '\\u2009________\\u2009')}</Fit></div>}
          {b.phase === 'lie' && <div style={{ position: 'absolute', left: 620, right: 30, top: 510, display: 'grid', justifyItems: 'center', gap: 60 }}><p style={{ fontSize: 40, fontWeight: 700, color: '#f2e4cd', textAlign: 'center' }}>Everybody else: make something up.</p><Crowd ids={b.order.filter((id) => id !== b.about)} done={b.done} players={players} size={86} /><Seconds clock={clock} style={{ background: '#1d1328', color: '#f0bd78', borderRadius: 50, padding: '14px 30px', font: '700 48px/1 var(--font-display)' }} /></div>}
          {b.bluff && (
            <div style={{ position: 'absolute', left: 620, right: 30, top: 244, bottom: 150, display: 'grid', gridAutoRows: 'minmax(0, 1fr)', gap: n > 6 ? 8 : 12 }}>
              {b.bluff.options.map((o, i) => {
                const open = b.bluff!.open.find((x) => x.option === i)
                return (
                  <div key={i} style={{ ...label, minHeight: 0, padding: '4px 22px 4px 50px', display: 'flex', alignItems: 'center', gap: 14, transition: 'all .4s', background: open?.truth ? '#9be0c1' : open ? '#d6a99b' : label.background, opacity: b.phase === 'reveal' && !open ? 0.5 : 1, boxShadow: now?.option === i ? '0 0 0 7px #f0bd78, 0 10px 20px #0008' : label.boxShadow }}>
                    <Hole /><Fit max={40} style={{ flex: 1, height: '100%', fontWeight: 700 }}>{o.text}</Fit>
                    {open && <div className="fade" style={{ display: 'flex', alignItems: 'center', gap: 10, maxWidth: 380, fontSize: 24, fontWeight: 800, textAlign: 'right' }}><span>{open.truth ? 'True' : open.house ? 'Moths' : open.by.map(name).join(' and ')}</span>{open.pickers.length > 0 && <span style={{ display: 'flex' }}>{open.pickers.map((id, j) => <span key={id} style={{ width: 44, marginLeft: j ? -10 : 0 }}><Avatar avatar={findPlayer(players, id).avatar} colour={findPlayer(players, id).colour} className="w-full" /></span>)}</span>}</div>}
                  </div>
                )
              })}
            </div>
          )}
          {t && (
            <>
              <Fit max={52} style={{ position: 'absolute', left: 620, right: 30, top: 24, height: 110, color: '#f2e4cd', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{t.truth === null ? 'Which one is true?' : 'The truth is out'}</Fit>
              <div style={{ position: 'absolute', left: 620, right: 30, top: 150, bottom: 150, display: 'grid', gridTemplateRows: '1fr 1fr', gap: 24 }}>{t.options.map((o, i) => <div key={\`\${t.number}\${i}\`} className="rise" style={{ ...label, minHeight: 0, padding: '16px 34px 16px 56px', display: 'flex', flexDirection: 'column', background: t.truth === null ? label.background : t.truth === i ? '#9be0c1' : '#d6a99b' }}><Hole /><Fit max={60} style={{ flex: 1, fontWeight: 800 }}>{o}</Fit>{t.truth !== null && <div className="fade" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, height: 74, fontSize: 32, fontWeight: 800 }}><span>{t.truth === i ? 'True' : 'A lie'}</span>{t.pickers![i]!.map((id) => <span key={id} style={{ width: 62 }}><Avatar avatar={findPlayer(players, id).avatar} colour={findPlayer(players, id).colour} className="w-full" /></span>)}</div>}</div>)}</div>
            </>
          )}
          {(b.phase === 'pick' || b.phase === 'judge') && <div style={{ position: 'absolute', left: 620, right: 30, bottom: 34, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><Crowd ids={b.order.filter((id) => id !== b.about)} done={b.done} players={players} size={b.order.length > 7 ? 66 : 74} /><Seconds clock={clock} style={{ background: '#1d1328', color: '#f0bd78', borderRadius: 50, padding: '12px 24px', font: '700 40px/1 var(--font-display)' }} /></div>}
          {gains.length > 0 && <div style={{ position: 'absolute', left: 600, right: 10, bottom: 18, maxHeight: 120, display: 'flex', flexWrap: 'wrap', gap: '8px 10px', justifyContent: 'center' }}>{gains.map((id) => <Tag key={id} id={id} players={players} size={gains.length > 5 ? 40 : 46} extra={<b style={{ color: '#f0bd78' }}>+{b.gained[id]!.toLocaleString('en-US')}</b>} style={{ maxWidth: gains.length > 5 ? 248 : 370, fontSize: 24 }} />)}</div>}
        </>
      )}
    </Stage>
  )
}
`;export{e as default};