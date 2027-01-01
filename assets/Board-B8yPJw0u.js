var e=`import type { CSSProperties } from 'react'
import type { PlayerView } from '../../../shared/protocol'
import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import type { Page, Public } from './engine'
import { Photo } from './Photos'

type Story = Public['stories'][number]
const INK = '#1d1d1b'
const paper: CSSProperties = { background: 'linear-gradient(178deg, #f8f4e8, #e6dfc9)', color: INK, boxShadow: '0 16px 30px #000a' }
const SECTION: Record<Page, string> = { headline: 'Front page', advert: 'Small ads', problem: 'Dear Doris', photo: 'Seen about town' }

/** One finished piece, set the way its page of the paper would. \`big\` fills the page, otherwise it is a clipping. */
export function Piece({ t, page, players, big }: { t: Story; page: Page; players: PlayerView[]; big?: boolean }) {
  const of = findPlayer(players, t.of)
  const k = big ? 1 : 0.5
  if (page === 'photo')
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: big ? 'column' : 'row', gap: 26 * k, alignItems: 'center', minHeight: 0 }}>
        <div style={{ width: big ? 720 : 200, flexShrink: 0, border: \`\${big ? 5 : 3}px solid \${INK}\` }}><Photo n={t.photo!} of={of} /></div>
        <Fit max={big ? 66 : 40} style={{ flex: 1, width: '100%', alignSelf: 'stretch', fontWeight: 700 }}>{t.twist}</Fit>
      </div>
    )
  const quote = <Fit max={big ? 62 : 36} style={{ flex: 1, fontWeight: 700, fontStyle: page === 'problem' ? 'normal' : 'italic' }}>{page === 'problem' ? t.words : \`“\${t.words}”\`}</Fit>
  const says = <div style={{ textAlign: 'center', fontSize: big ? 34 : 24, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{{ headline: \`says \${of.name}\`, advert: \`\${of.name}, \${big ? 'happy customer' : 'customer'}\`, problem: big ? \`Yours, Doris (\${of.name})\` : \`Doris (\${of.name})\` }[page]}</div>
  const top = { fontFamily: page === 'problem' ? 'var(--font-body)' : 'var(--font-display)', fontWeight: 700 }
  const twist = page === 'headline' ? t.twist.toUpperCase() : t.twist
  if (!big)
    return (
      <div style={{ height: '100%', display: 'flex', gap: 14, minHeight: 0 }}>
        <Fit max={48} min={20} style={{ flex: 1.25, ...top, ...(page === 'advert' ? { background: INK, color: '#ffe14a', padding: '2px 8px' } : { borderRight: \`3px solid \${INK}\`, paddingRight: 12 }) }}>{twist}</Fit>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>{quote}{says}</div>
      </div>
    )
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
      {page === 'problem' && <div style={{ fontStyle: 'italic', fontSize: 38 }}>Dear Doris,</div>}
      <Fit max={page === 'problem' ? 76 : 130} style={{ flex: 1.3, ...top, ...(page === 'advert' ? { background: INK, color: '#ffe14a', padding: '10px 30px' } : {}) }}>{twist}</Fit>
      <div style={{ height: 5, background: INK, flexShrink: 0 }} />
      {quote}{says}
    </div>
  )
}

const Press = () => (
  <svg viewBox="0 0 900 380" style={{ width: 900 }} aria-hidden="true">
    <path d="M90 330H810L780 370H120Z" fill="#101213" />
    <rect x="110" y="70" width="680" height="260" rx="22" fill="#3c4349" stroke="#101213" strokeWidth="8" />
    {[210, 370, 530, 690].map((x, i) => <g key={x}><circle cx={x} cy={i % 2 ? 230 : 160} r="68" fill="#85857f" stroke="#101213" strokeWidth="8" /><circle cx={x} cy={i % 2 ? 230 : 160} r="16" fill="#101213" /></g>)}
    <path d="M0 250Q90 250 142 180Q210 60 280 170T440 250T600 170T770 250Q820 280 900 250" fill="none" stroke="#f5f1e4" strokeWidth="18" />
    <rect x="130" y="40" width="640" height="36" rx="10" fill="#d8232a" stroke="#101213" strokeWidth="8" />
  </svg>
)

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const t = b.phase === 'story' ? b.stories[b.at] : null
  const working = b.phase === 'words' || b.phase === 'twist'
  const wide = b.stories.length < 3 ? 1 : 2
  const best = b.stories.find((x) => x.best)
  return (
    <Stage label={t ? \`\${t.twist}: \${t.words}\` : SECTION[b.page]}>
      <div style={{ ...paper, position: 'absolute', inset: b.phase === 'words' || b.phase === 'twist' ? '0 0 auto' : '0 0 0', height: working ? 190 : undefined, padding: '16px 40px 0' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 30, height: 104, borderBottom: \`6px double \${INK}\` }}>
          <h2 style={{ font: '700 48px/1.35 var(--font-display)', color: '#d8232a', letterSpacing: 1, whiteSpace: 'nowrap' }}>THE DAILY TWIST</h2>
          <span style={{ flex: 1, textAlign: 'right', font: \`700 34px/1.3 var(--font-body)\`, paddingBottom: 12, whiteSpace: 'nowrap' }}>{SECTION[b.page]}</span>
          {(working || b.phase === 'vote') && <Seconds clock={clock} style={{ background: '#ffe14a', color: INK, font: '700 39px/1 var(--font-display)', padding: '14px 18px', marginBottom: 12, minWidth: 92, textAlign: 'center' }} />}
        </div>
        {working && <p style={{ textAlign: 'center', font: \`700 32px/1.7 var(--font-body)\` }}>{b.phase === 'words' ? 'All the news that never happened' : 'Our reporters are checking none of the facts'}</p>}
        {t && <div key={b.at} className="rise" style={{ position: 'absolute', inset: '150px 60px 50px' }}><Piece t={t} page={b.page} players={players} big /></div>}
        {(b.phase === 'vote' || b.phase === 'result') && (
          <div style={{ position: 'absolute', inset: \`138px 34px \${b.phase === 'vote' ? 130 : 26}px\`, display: 'grid', gridTemplateColumns: \`repeat(\${wide}, minmax(0, 1fr))\`, gridAutoRows: 'minmax(0, 1fr)', gap: 14 }}>
            {b.stories.map((x, i) => (
              <div key={i} style={{ minHeight: 0, padding: 12, display: 'flex', flexDirection: 'column', gap: 6, border: \`3px solid \${INK}\`, background: x.best ? '#ffe14a' : '#fffdf5', opacity: b.phase === 'result' && !x.best && !x.votes.length ? 0.6 : 1, position: 'relative' }}>
                <div style={{ flex: 1, minHeight: 0 }}><Piece t={x} page={b.page} players={players} /></div>
                {x.by && <div className="fade" style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}><Tag id={x.by} players={players} size={36} /><Crowd ids={x.votes} done={x.votes} players={players} size={36} style={{ gap: 4 }} /></div>}
              </div>
            ))}
          </div>
        )}
        {b.phase === 'vote' && <Crowd ids={b.order} done={b.done} players={players} size={78} style={{ position: 'absolute', left: 0, right: 0, bottom: 22 }} />}
      </div>
      {working && (
        <div style={{ position: 'absolute', inset: '230px 0 0', display: 'grid', justifyItems: 'center', alignContent: 'space-evenly', color: '#fff' }}>
          <p style={{ font: '700 48px/1.1 var(--font-display)', textAlign: 'center' }}>{b.phase === 'words' ? (b.page === 'photo' ? 'Choose your press photo' : 'A few harmless questions') : { headline: 'Now write the headline', advert: 'What is being sold?', problem: 'What was the problem?', photo: 'Now write the caption' }[b.page]}</p>
          <Press /><Crowd ids={b.order} done={b.done} players={players} size={96} />
        </div>
      )}
      {b.phase === 'result' && best && <span className="pop" style={{ position: 'absolute', left: 610, top: 30, background: '#1d1d1b', color: '#ffe14a', font: '700 26px/1 var(--font-display)', padding: '14px 20px', transform: 'rotate(4deg)', boxShadow: '0 8px 14px #0008' }}>SCOOP OF THE DAY</span>}
    </Stage>
  )
}
`;export{e as default};