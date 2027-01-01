var e=`import { useState, type ReactNode } from 'react'
import { Avatar } from '../../../ui/avatars'
import { Pad } from '../../party/Pad'
import { Ask, Foot, LookUp, Pick, Write } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { MAX_ANSWER, type Action, type Private, type Public } from './engine'
import { KINDS, type Kind } from './tests'

const PENS = ['#33243c', '#f25f5c', '#3f7fb8', '#5f9455']
type P = ControllerProps<Public, Private, Action>

/** Tap players on and off until there are enough. */
function Choose({ ids, players, need, note, button, busy, onSend }: { ids: string[]; players: P['players']; need: number; note?: (id: string) => ReactNode; button: string; busy: boolean; onSend: (ids: string[]) => void }) {
  const [on, setOn] = useState<string[]>([])
  const toggle = (id: string) => setOn(on.includes(id) ? on.filter((x) => x !== id) : on.length < need ? [...on, id] : need === 1 ? [id] : on)
  return (
    <>
      <div className="grid gap-2">{ids.map((id) => { const p = findPlayer(players, id); return <button key={id} type="button" data-choice aria-pressed={on.includes(id)} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-lg font-bold" style={{ background: on.includes(id) ? '#ffd35c' : 'var(--quiet)', color: on.includes(id) ? '#33243c' : '#fff' }} onClick={() => toggle(id)}><span className="w-10 shrink-0"><Avatar avatar={p.avatar} colour={p.colour} className="w-full" /></span><span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{p.name}</span>{note?.(id)}</button> })}</div>
      <Foot><button type="button" data-move className="btn btn-main w-full py-3.5 text-xl" disabled={busy || on.length !== need} onClick={() => onSend(on)}>{on.length === need ? button : \`Choose \${need - on.length} more\`}</button></Foot>
    </>
  )
}
function Plan({ board: b, players, me, busy, act }: P) {
  const [kind, setKind] = useState<Kind | null>(null)
  if (!kind) return <><Ask over="You are the shepherd">Choose a test</Ask><Pick busy={busy} onPick={(k) => setKind(k as Kind)} options={b.offer.map((k) => ({ value: k, text: <><b className="text-xl">{KINDS[k].title}</b><br /><span className="text-(--soft)">{KINDS[k].how} {b.crewSize[k]} players.</span></> }))} /></>
  return <><Ask small over={KINDS[kind].title}>Who takes it?</Ask><Choose key={kind} ids={b.order.filter((id) => id !== me.id)} players={players} need={b.crewSize[kind]} note={(id) => <span className="shrink-0 text-sm font-medium">{b.tested[id] ? \`Tested \${b.tested[id]}×\` : 'New'}</span>} button="Step forward" busy={busy} onSend={(crew) => act({ type: 'plan', kind, crew })} /><button type="button" className="btn btn-ghost !py-2 text-haze" onClick={() => setKind(null)}>Another test</button></>
}
/** Rings only after a second tap. There is one pull for each player. */
function BellButton({ busy, act, wolves }: { busy: boolean; act: P['act']; wolves: number }) {
  const [sure, setSure] = useState(false)
  if (!sure) return <button type="button" data-bell className="btn w-full py-3 text-lg font-bold" style={{ background: '#f25f5c', color: '#2a0d12' }} onClick={() => setSure(true)}>Ring the bell</button>
  return <div className="well grid gap-2 !rounded-2xl p-3 text-center"><p>You can ring once in the game, and must then name {wolves === 1 ? 'the wolf' : \`all \${wolves} wolves\`}.</p><div className="grid grid-cols-2 gap-2"><button type="button" className="btn btn-soft" onClick={() => setSure(false)}>Not yet</button><button type="button" data-bell className="btn font-bold" style={{ background: '#f25f5c', color: '#2a0d12' }} disabled={busy} onClick={() => act({ type: 'bell' })}>Ring it</button></div></div>
}
export function Controller(props: P) {
  const { board: b, mine, me, players, myTurn, busy, act, clock } = props
  const name = (id: string) => findPlayer(players, id).name
  const t = b.test
  // A part of the game takes several steps of the clock. Only the last one may send what is half done.
  const last = b.hurry ? clock : null
  const bell = mine.canBell && <div className="mt-auto pt-3"><BellButton key={b.phase} busy={busy} act={act} wolves={b.wolves} /></div>
  if (b.phase === 'roles')
    return (
      <div className="flex flex-1 flex-col gap-4">
        <div className="my-auto grid gap-3 rounded-3xl px-5 py-7 text-center" style={{ background: '#fff8ec', color: '#33243c' }}>
          <p className="font-display text-2xl font-bold leading-tight">{mine.wolf ? 'You are a wolf' : 'You are a sheep'}</p>
          <p className="text-lg leading-snug">{mine.wolf ? (mine.pack.length ? \`So \${mine.pack.length > 1 ? 'are' : 'is'} \${mine.pack.join(' and ')}. Blend in until dark.\` : 'You are alone. Blend in until dark.') : \`Find the \${b.wolves === 1 ? 'wolf' : \`\${b.wolves} wolves\`} before dark.\`}</p>
        </div>
        <button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy || !myTurn} onClick={() => act({ type: 'ready' })}>{myTurn ? 'Baa' : 'Waiting for the others'}</button>
      </div>
    )
  if (b.phase === 'plan') return <div className="flex flex-1 flex-col gap-3">{myTurn ? <Plan key={b.test?.number ?? 0} {...props} /> : <LookUp title="The shepherd is choosing">{name(b.shepherd)} picks a test for some of you.</LookUp>}{bell}</div>
  if (b.phase === 'call' && t) {
    const inIt = t.crew.includes(me.id)
    if (!mine.wolf) return <LookUp title={inIt ? 'Step forward' : 'A test'}>{inIt ? 'You are in this test.' : 'You are not in this one.'}</LookUp>
    const sheep = t.crew.filter((id) => id !== me.id && !mine.pack.includes(name(id)) && !mine.tricked.includes(id))
    return (
      <div className="flex flex-1 flex-col gap-3"><Ask small over={inIt ? 'You are in this test' : 'You are not in this one'}>{mine.hacks ? \`\${mine.hacks} \${mine.hacks === 1 ? 'trick' : 'tricks'} left\` : 'No tricks left'}</Ask>
        {mine.hacks > 0 && <div className="grid gap-2.5">{inIt && (mine.real ? <p className="text-center text-(--soft)">You will see what the sheep see.</p> : <button data-trick className="btn btn-soft w-full !whitespace-normal py-3 text-lg" disabled={busy} onClick={() => act({ type: 'disguise' })}>See the sheep’s task</button>)}{sheep.map((id) => <button key={id} data-trick className="btn btn-soft w-full !whitespace-normal py-3 text-lg" disabled={busy} onClick={() => act({ type: 'trick', player: id })}>Give {name(id)} the wolves’ task</button>)}</div>}
        <p className="text-center text-haze">Or do nothing.</p></div>
    )
  }
  if (b.phase === 'work' && t && myTurn && mine.prompt) {
    const over = mine.wolf ? (mine.real ? 'This is what the sheep see' : 'The sheep have a different task') : KINDS[t.kind].title
    if (t.kind === 'draw') return <Pad key={t.number} pens={PENS} button="Show it" busy={busy} clock={last} onSend={(drawing) => act({ type: 'draw', drawing })}><Ask small over={over}>{mine.prompt}</Ask></Pad>
    if (t.kind === 'write') return <div className="flex flex-1 flex-col gap-4"><Ask over={over}>{mine.prompt}</Ask><Write key={t.number} label="Your answer" max={MAX_ANSWER} button="Say it" busy={busy} clock={last} onSend={(text) => act({ type: 'write', text })} /></div>
    return <div className="flex flex-1 flex-col gap-4"><Ask over={over}>{mine.prompt}</Ask><Pick busy={busy} onPick={(i) => act({ type: 'pick', n: Number(i) })} options={mine.options.map((text, value) => ({ value, text }))} /></div>
  }
  if (b.phase === 'talk') return <div className="flex flex-1 flex-col gap-3"><LookUp title={t?.crew.includes(me.id) ? 'Explain yourself' : 'Ask questions'}>{t?.prompt}</LookUp><button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy || !myTurn} onClick={() => act({ type: 'ready' })}>{myTurn ? 'Next test' : 'Waiting for the others'}</button>{bell}</div>
  if (b.phase === 'accuse') return myTurn ? <div className="flex flex-1 flex-col gap-3"><Ask over="The bell is ringing">{b.wolves === 1 ? 'Who is the wolf?' : \`Who are the \${b.wolves} wolves?\`}</Ask><Choose ids={b.order.filter((id) => id !== me.id)} players={players} need={b.wolves} button="Accuse" busy={busy} onSend={(list) => act({ type: 'accuse', players: list })} /></div> : <LookUp title="The bell!">{name(b.ringer!)} is about to name somebody.</LookUp>
  if (b.phase === 'judge') return myTurn ? <div className="flex flex-1 flex-col gap-4"><Ask over="Send them away?">{b.accused.map(name).join(', ')}</Ask><Pick busy={busy} onPick={(v) => act({ type: 'judge', yes: v === 1 })} options={[{ value: 1, text: 'Yes, all of them' }, { value: 0, text: 'No, they stay' }]} /><p className="text-center text-haze">It takes a yes from everybody.</p></div> : <LookUp title={b.accused.includes(me.id) ? 'You are accused!' : 'Voted'}>{b.accused.includes(me.id) ? 'Say something. Quickly.' : 'The others are thinking.'}</LookUp>
  if (b.end) return <LookUp title={(b.end.winner === 'wolves') === mine.wolf ? 'You win' : 'You lose'}>{b.end.why}</LookUp>
  if (b.phase === 'stay') return <LookUp title={b.verdict ? 'They may stay' : 'Never mind'}>The search goes on.</LookUp>
  return <LookUp title={b.phase === 'work' && t?.crew.includes(me.id) ? 'Done' : 'A test is on'}>Look at the field.</LookUp>
}
`;export{e as default};