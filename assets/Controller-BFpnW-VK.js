var e=`import { useEffect, useRef, useState } from 'react'
import { DOODLES, type Drawing } from '../../party/drawing'
import { Pad } from '../../party/Pad'
import { Ask, Foot, LookUp, Skip, TimeBar, Write } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { BASIC_PENS, CLOTHS, CUTS, MAX_SLOGAN, PENS, type Action, type Private, type Public } from './engine'
import { Shirt, Tee } from './Tee'
import { useLastCall } from '../../party/clock'

/** Two big buttons to hammer. Taps are sent in bunches. */
function Tapper({ pair, act }: { pair: [Parameters<typeof Shirt>[0]['shirt'], Parameters<typeof Shirt>[0]['shirt']]; act: (a: Action) => void }) {
  const waiting = useRef<[number, number]>([0, 0])
  const send = useRef(act)
  send.current = act
  const [count, setCount] = useState<[number, number]>([0, 0])
  useEffect(() => {
    const flush = () => waiting.current.forEach((n, side) => { if (n) { send.current({ type: 'tap', side, n: Math.min(20, n) }); waiting.current[side as 0 | 1] = 0 } })
    const t = setInterval(flush, 400)
    return () => { clearInterval(t); flush() }
  }, [])
  return <div className="grid flex-1 grid-cols-2 gap-3">{pair.map((t, side) => <button key={side} type="button" aria-label={\`Tap for \${t.text}\`} onPointerDown={(e) => { e.preventDefault(); waiting.current[side as 0 | 1]++; setCount((c) => (side ? [c[0], c[1] + 1] : [c[0] + 1, c[1]])) }} className="grid touch-none select-none content-center justify-items-center gap-2 rounded-3xl p-1 active:scale-95" style={{ background: 'var(--panel)', boxShadow: 'inset 0 0 0 3px var(--edge)' }}><Shirt shirt={t} w={130} /><b className="font-display text-3xl text-gold">{count[side]}</b></button>)}</div>
}

const NAMES = ['Cream', 'Black', 'Red', 'Blue', 'Yellow', 'Green', 'Purple', 'Pink']
export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const [cloth, setCloth] = useState<number | null>(null)
  const [art, setArt] = useState(0)
  const [word, setWord] = useState(0)
  const [cut, setCut] = useState(0)
  /** Strokes added to one of the dealt drawings. */
  const [extra, setExtra] = useState<{ n: number; drawing: Drawing } | null>(null)
  const [reworking, setReworking] = useState(false)
  const pensOf = (c: number) => (b.config.wardrobe ? PENS[c]! : PENS[c]!.slice(0, BASIC_PENS))
  useEffect(() => { setCloth(null); setArt(0); setWord(0); setExtra(null); setReworking(false) }, [mine.drawn, b.round])
  const pick = b.phase === 'make' && myTurn && mine.art[art] && mine.words[word] ? { a: mine.art[art]!, w: mine.words[word]! } : null
  useLastCall(b.phase === 'make' ? clock : null, () => { if (pick) make(pick.a.n, pick.w.n) })
  function make(n: number, slogan: number) { act({ type: 'make', art: n, slogan, ...(b.config.wardrobe ? { cut } : {}), ...(extra?.n === n ? { extra: extra.drawing } : {}) }) }
  const enough = (text: string) => <Skip busy={busy} onClick={() => act({ type: 'enough' })}>{text}</Skip>
  if (b.phase === 'draw' && myTurn)
    return (
      <div className="flex flex-1 flex-col gap-2"><TimeBar clock={clock} />
        {cloth === null ? (
          <>
            <Ask over={\`Drawing \${mine.drawn + 1} of \${b.config.drawings}\`}>Pick a shirt</Ask>
            <div className="grid grid-cols-2 gap-3 min-[360px]:grid-cols-3">{CLOTHS.map((_, i) => <button key={i} data-choice aria-label={NAMES[i]} className="rounded-2xl bg-white/5 p-2 active:scale-95" onClick={() => setCloth(i)}><svg viewBox="0 0 400 420" className="w-full"><Tee cloth={i} /></svg></button>)}</div>
            <div className="mt-auto grid">{mine.drawn > 0 && enough('That is enough')}</div>
          </>
        ) : (
          <Pad key={mine.drawn} pens={pensOf(cloth)} paper={CLOTHS[cloth]!} button={mine.drawn + 1 === b.config.drawings ? 'Finish' : 'Next drawing'} busy={busy} clock={clock} undo onSend={(drawing) => act({ type: 'draw', cloth, drawing })}>
            <p className="text-center text-(--soft)">Draw anything. How about <b className="text-gold">{mine.idea}</b>?</p>
          </Pad>
        )}
      </div>
    )
  if (b.phase === 'slogans' && myTurn)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask over="As many as you can">Write slogans</Ask>
        <Write key={b.step} keep label="A slogan for a shirt" max={MAX_SLOGAN} button="Add it" busy={busy} clock={clock} onSend={(text) => act({ type: 'slogan', text })} under={enough('I am out of ideas')} />
        <ul className="flex flex-wrap justify-center gap-2">{[...mine.slogans].reverse().map((t) => <li key={t} className="chip !whitespace-normal">{t}</li>)}</ul>
      </div>
    )
  if (pick && reworking)
    return (
      <div className="flex flex-1 flex-col gap-2"><TimeBar clock={clock} />
        <Pad key={pick.a.n} pens={pensOf(pick.a.cloth)} paper={CLOTHS[pick.a.cloth]!} base={pick.a.drawing} button="Keep it" busy={busy} undo onSend={(drawing) => { setExtra({ n: pick.a.n, drawing }); setReworking(false) }} under={<Skip busy={busy} onClick={() => setReworking(false)}>Back</Skip>}><Ask small>Add to the drawing</Ask></Pad>
      </div>
    )
  if (b.phase === 'tap' && b.pair) return <div className="flex flex-1 flex-col gap-2"><TimeBar clock={clock} /><Ask small>Tap! Tap! Tap!</Ask><Tapper pair={b.pair} act={act} /></div>
  if (pick)
    return (
      <div className="flex flex-1 flex-col gap-2"><TimeBar clock={clock} /><Ask small>{b.config.wardrobe ? 'Make a garment' : 'Make a shirt'}</Ask>
        {b.config.wardrobe && <div className="flex justify-center gap-1.5" role="radiogroup" aria-label="Garment">{CUTS.map((c, i) => <button key={c} data-choice role="radio" aria-checked={i === cut} onClick={() => setCut(i)} className="h-9 rounded-full px-3 font-semibold" style={{ background: i === cut ? 'var(--color-gold)' : 'var(--chip)', color: i === cut ? '#221a02' : '#fff' }}>{c}</button>)}</div>}
        <div className="flex items-center justify-center gap-2">
          <Shirt shirt={{ cut, cloth: pick.a.cloth, drawing: extra?.n === pick.a.n ? [...pick.a.drawing, ...extra.drawing] : pick.a.drawing, text: pick.w.text }} w={190} />
          <div className="grid gap-1.5" role="radiogroup" aria-label="Drawing">{mine.art.map((a, i) => <button key={a.n} data-choice role="radio" aria-checked={i === art} aria-label={\`Drawing \${i + 1}\`} onClick={() => setArt(i)} className="w-16 rounded-xl p-0.5" style={{ background: i === art ? 'var(--color-gold)' : 'var(--chip)' }}><svg viewBox="0 0 400 420"><Tee cloth={a.cloth} drawing={a.drawing} /></svg></button>)}</div>
        </div>
        {b.config.rework && b.round === 2 && <button type="button" data-choice className="btn btn-soft self-center !py-2" onClick={() => setReworking(true)}>{extra?.n === pick.a.n ? 'Rework it again' : 'Rework the drawing'}</button>}
        <div className="grid gap-1.5" role="radiogroup" aria-label="Slogan">{mine.words.map((w, i) => <button key={w.n} data-choice role="radio" aria-checked={i === word} onClick={() => setWord(i)} className="rounded-xl px-3 py-2 font-bold leading-tight [overflow-wrap:anywhere]" style={{ background: i === word ? 'var(--color-gold)' : 'var(--quiet)', color: i === word ? '#221a02' : '#fff' }}>{w.text}</button>)}</div>
        <Foot><button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={busy} onClick={() => make(pick.a.n, pick.w.n)}>Print {b.config.wardrobe ? 'it' : 'this shirt'}</button></Foot>
      </div>
    )
  if (b.phase === 'duel' && myTurn && b.pair)
    return (
      <div className="flex flex-1 flex-col gap-2"><TimeBar clock={clock} /><Ask small>Which shirt wins?</Ask>
        <div className="grid flex-1 content-center gap-3 min-[360px]:grid-cols-2">{b.pair.map((t, side) => <button key={side} data-move disabled={busy} onClick={() => act({ type: 'vote', side })} className="grid justify-items-center rounded-3xl p-2 active:scale-95" style={{ background: 'var(--panel)', boxShadow: 'inset 0 0 0 3px var(--edge)' }}><Shirt shirt={t} w={170} /></button>)}</div>
      </div>
    )
  if (b.phase === 'result' && b.pair) { const won = b.pair[b.winner!]!; return <LookUp title={won.by === me.id ? 'Your shirt won!' : 'Fight over'}>{won.by !== me.id && b.pair.some((t) => t.by === me.id) ? 'Your shirt is in the bargain bin.' : \`“\${won.text}” stays on.\`}</LookUp> }
  if (b.phase === 'champion' && b.champion) return <LookUp title={b.champion.by === me.id ? 'You are the champion!' : \`\${findPlayer(players, b.champion.by!).name} wins the round\`}>{b.round === 1 ? 'Next: everybody makes another shirt.' : 'Next: the final.'}</LookUp>
  return <LookUp title={b.phase === 'duel' ? 'Voted!' : 'Done!'}><svg viewBox="0 0 400 420" className="mx-auto mb-3 w-36"><Tee cloth={4} drawing={DOODLES[0]} /></svg>Waiting for the others.</LookUp>
}
`;export{e as default};