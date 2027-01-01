var e=`import { Avatar } from '../../../ui/avatars'
import { Pad } from '../../party/Pad'
import { Ask, LookUp, Pick, Skip, TimeBar, Write } from '../../party/Phone'
import { Sketch } from '../../party/Sketch'
import { findPlayer, type ControllerProps } from '../../views'
import { INK, MAX_NAME, PENS, type Action, type Private, type Public } from './engine'

export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const scene = b.on[0]
  const own = !!scene && mine.guilty.includes(scene.id)
  if (b.phase === 'draw' && myTurn && mine.weapon)
    return <div className="flex flex-1 flex-col"><TimeBar clock={clock} /><Pad key={b.step} pens={PENS} paper="#f8f0dc" ink={INK} button="Done" busy={busy} clock={clock} undo onSend={(drawing) => act({ type: 'draw', drawing })} under={<Skip busy={busy} onClick={() => act({ type: 'pass' })}>Skip</Skip>}><p className="text-center text-lg font-semibold leading-snug">Draw {mine.weapon} and hide the letter <b className="font-display text-2xl text-gold">{mine.letter}</b> in it</p></Pad></div>
  if (b.phase === 'invite' && myTurn)
    return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over="A guest for the party, entirely made up">Who do you invite?</Ask><Write key={b.step} label="For example: a colonel with a secret" max={MAX_NAME} button="Invite them" busy={busy} clock={clock} onSend={(name) => act({ type: 'invite', name })} under={<Skip busy={busy} onClick={() => act({ type: 'pass' })}>Let the butler pick</Skip>} /></div>
  if (b.phase === 'dark' && myTurn) {
    const others = b.guests.some((g) => !g.dead && g.name !== mine.guest)
    return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over="Be quick">Tap a guest to murder them</Ask><Pick busy={false} options={b.guests.map((g, value) => ({ value, text: g.name, off: g.dead ? 'gone' : g.name === mine.guest && others ? 'your guest' : false }))} onPick={(guest) => act({ type: 'murder', guest })} /></div>
  }
  if (b.phase === 'choose' && myTurn)
    return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask>Which case shall we solve?</Ask><div className="grid grid-cols-2 gap-3">{b.on.map((c, i) => <button key={c.id} data-move disabled={busy} className="rounded-2xl bg-[#f8f0dc] p-2 font-bold leading-tight text-[#1c1504]" onClick={() => act({ type: 'choose', case: c.id })}><Sketch drawing={c.drawing} pens={PENS} /><span className="[overflow-wrap:anywhere]">{i ? 'B' : 'A'}: {c.victim}</span>{mine.guilty.includes(c.id) && <span className="block text-sm text-[#b3283a]">This was you</span>}</button>)}</div></div>
  if (['accuse', 'host', 'cold'].includes(b.phase) && myTurn && scene) {
    const host = b.phase === 'host'
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
        <div className="flex items-center gap-3">{!host && <div className="w-24 shrink-0 rounded-xl bg-[#f8f0dc]"><Sketch drawing={scene.drawing} pens={PENS} /></div>}<h2 className="min-w-0 flex-1 font-display text-lg font-semibold leading-tight [overflow-wrap:anywhere]">{host ? \`Who invited \${scene.victim}?\` : \`Who murdered \${scene.victim}?\`}</h2></div>
        {!host && own && <p className="rounded-xl bg-(--chip) px-3 py-2 text-center font-semibold text-gold">It was you. Point at somebody else and look innocent.</p>}
        {host && scene.victim === mine.guest && <p className="rounded-xl bg-(--chip) px-3 py-2 text-center font-semibold text-gold">It was you. Point at somebody else.</p>}
        <div className="grid grid-cols-2 gap-2">{b.order.filter((id) => id !== me.id).map((id) => { const p = findPlayer(players, id); return <button key={id} data-move disabled={busy} className="flex min-h-14 items-center gap-2 rounded-2xl bg-(--quiet) px-2 py-1.5 text-left font-bold leading-tight" onClick={() => act({ type: 'accuse', who: id })}><span className="w-10 shrink-0"><Avatar avatar={p.avatar} colour={p.colour} className="w-full" /></span><span className={\`min-w-0 [overflow-wrap:anywhere] \${p.name.length > 12 ? 'text-xs' : p.name.length > 8 ? 'text-sm' : ''}\`}>{p.name}</span></button> })}</div>
      </div>
    )
  }
  const v = b.verdict
  if (v) return <LookUp title={v.accused === me.id ? (v.guilty ? 'Caught!' : 'You are innocent. This time.') : own ? 'You got away with it' : v.right.includes(me.id) ? '+500' : v.guilty ? 'Case closed' : 'Case unsolved'}>{own && !v.guilty ? 'For now. Keep a straight face.' : v.hosts.includes(me.id) ? 'And you knew who the host was: +250.' : undefined}</LookUp>
  if (b.phase === 'morning') return <LookUp title="Study the gallery">Every drawing there has a letter of its maker’s name in it.</LookUp>
  if (b.phase === 'freeze') return <LookUp title="Cold cases">Be ready. This goes fast.</LookUp>
  if (b.phase === 'archive') return <LookUp title={\`\${(b.scores[me.id] ?? 0).toLocaleString('en-US')} points\`}>All secret points have been paid.</LookUp>
  return <LookUp title={{ draw: 'The ink is drying', invite: \`\${mine.guest ?? 'Your guest'} is on the way\`, dark: 'It is done' }[b.phase as string] ?? 'Noted'}>Waiting for the others.</LookUp>
}
`;export{e as default};