var e=`import { Crowd, Fit, Seconds, Stage, Tag } from '../../party/Stage'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'

const page = { background: 'linear-gradient(90deg, #d8c9a3 0, #f6eeda 3%, #f6eeda 96%, #e2d4b0)', color: '#231b10', boxShadow: '0 14px 24px #000a' }
const HEAD = { definition: 'What does it mean?', synonym: 'Coin a word that means the same', sentence: 'Use the new word in a sentence' }

export function Board({ board: b, players, clock }: BoardProps<Public>) {
  const who = (id: string | null) => (id ? findPlayer(players, id).name : 'The editors')
  const [meaning, twin, use] = b.entry
  const voting = b.phase === 'vote' || b.phase === 'result'
  if (b.phase === 'entry')
    return (
      <Stage label={\`The entry for \${b.word}\`}>
        <div className="rise" style={{ ...page, position: 'absolute', inset: '0 60px 0', borderRadius: 10, padding: '40px 80px', display: 'grid', gridTemplateRows: 'auto 1fr 1fr 1fr', gap: 18, }}>
          <div style={{ borderBottom: '6px double #231b10', paddingBottom: 14, display: 'flex', alignItems: 'baseline', gap: 30 }}><h2 style={{ fontSize: 124, lineHeight: 1 }}>{b.word}</h2><i style={{ fontSize: 48 }}>{b.kind}</i></div>
          {[['1.', meaning], ['Also:', twin], ['Example:', use]].map(([label, e]) => { const x = e as Public['entry'][number] | undefined; return <div key={label as string} style={{ display: 'grid', gridTemplateColumns: '190px 1fr', gap: 20, minHeight: 0, alignItems: 'center' }}><i style={{ fontSize: 42 }}>{label as string}</i><div style={{ display: 'grid', gridTemplateRows: '1fr auto', height: '100%', minHeight: 0 }}><Fit max={60} style={{ justifyItems: 'start', textAlign: 'left' }}>{x?.text ?? ''}</Fit><span style={{ fontSize: 26, color: '#93332e' }}>{who(x?.by ?? null)}</span></div></div> })}
        </div>
      </Stage>
    )
  return (
    <Stage label={\`\${b.word}: \${HEAD[b.part]}\`} style={{ color: '#f4ecd8' }}>
      <div style={{ ...page, position: 'absolute', left: 0, right: 0, top: 0, height: voting ? 168 : 520, transition: 'height .4s', borderRadius: 10, padding: voting ? '18px 170px 14px 50px' : '46px 180px 30px 80px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 26 }}><h2 key={b.word} style={{ fontSize: voting ? 72 : 150, lineHeight: 1 }}>{b.word}</h2><i style={{ fontSize: voting ? 34 : 50 }}>{b.kind}</i></div>
        <Fit key={\`\${b.part}-\${voting}\`} max={voting ? 34 : 54} style={{ flex: 1, justifyItems: 'start', textAlign: 'left' }}>{[meaning && \`1. \${meaning.text}\`, twin && \`Also: \${twin.text}\`].filter(Boolean).join('  ') || 'No known meaning. Yet.'}</Fit>
        <Seconds clock={b.phase === 'result' ? null : clock} style={{ position: 'absolute', right: 34, top: 28, width: 110, height: 110, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#93332e', color: '#fff', font: '600 40px/1 var(--font-display)' }} />
      </div>
      {b.phase === 'write' && (
        <div style={{ position: 'absolute', inset: '560px 0 0', display: 'grid', alignContent: 'space-evenly', justifyItems: 'center' }}><h3 style={{ font: '600 56px/1.1 var(--font-display)', textAlign: 'center', color: '#e9c777' }}>{b.part === 'definition' ? HEAD.definition : b.part === 'synonym' ? HEAD.synonym : \`Use “\${twin?.text ?? b.word}” in a sentence\`}</h3><Crowd ids={b.order} done={b.done} players={players} size={104} /></div>
      )}
      {voting && (
        <div style={{ position: 'absolute', inset: \`192px 0 \${b.phase === 'vote' ? 120 : 0}px\`, display: 'grid', gridTemplateColumns: b.drafts.length > 3 ? '1fr 1fr' : '1fr', gridAutoRows: '1fr', gap: 16 }}>
          {b.drafts.map((d, i) => {
            const won = b.winner === i
            return (
              <div key={i} className="rise" style={{ ...page, animationDelay: \`\${i * 0.08}s\`, minHeight: 0, borderRadius: 8, padding: '12px 26px', display: 'flex', flexDirection: 'column', gap: 6, opacity: b.phase === 'result' && !won ? 0.75 : 1, boxShadow: won ? '0 0 0 9px #e9c777, 0 12px 24px #000' : page.boxShadow }}>
                <Fit max={56} style={{ flex: 1, fontWeight: won ? 700 : 400 }}>{d.text}</Fit>
                {b.phase === 'result' && <div className="fade" style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 50 }}>{d.by && <Tag id={d.by} players={players} size={42} style={{ maxWidth: 260 }} />}<span style={{ flex: 1 }} /><Crowd ids={d.votes} done={d.votes} players={players} size={38} style={{ gap: 5, transform: 'translateY(6px)' }} />{d.points > 0 && <b style={{ fontSize: 32, color: '#93332e' }}>+{d.points.toLocaleString('en-US')}</b>}</div>}
              </div>
            )
          })}
        </div>
      )}
      {b.phase === 'vote' && <Crowd ids={b.order} done={b.done} players={players} size={78} style={{ position: 'absolute', left: 0, right: 0, bottom: 6 }} />}
    </Stage>
  )
}
`;export{e as default};