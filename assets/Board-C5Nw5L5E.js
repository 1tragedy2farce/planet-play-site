var e=`import { useEffect, useRef } from 'react'
import { colourOf } from '../../shared/protocol'
import { Avatar } from '../../ui/avatars'
import { findPlayer, type BoardProps } from '../views'
import { CardBack, CardFace } from './Card'
import { cardName, type TwinPublic } from './engine'

export function TwinBoard({ board: b, players, theme }: BoardProps<TwinPublic>) {
  // Remember the last face so a card turning over does not go blank halfway round.
  const faces = useRef<Record<number, number>>({})
  b.cards.forEach((c, i) => { if (c.symbol !== null) faces.current[i] = c.symbol })
  useEffect(() => { faces.current = {} }, [b.order.join(), b.cards.length])
  const rows = Math.ceil(b.cards.length / b.columns)
  // Fit the whole table in the space available, whatever its shape.
  return (
    <div className="grid h-full w-full place-items-center" style={{ containerType: 'size' }}>
      <div className="grid" style={{ gridTemplateColumns: \`repeat(\${b.columns}, 1fr)\`, gap: '0.7rem', width: \`min(100cqw, calc((100cqh - \${(rows - 1) * 0.7}rem) / \${rows} * .806 * \${b.columns} + \${(b.columns - 1) * 0.7}rem))\` }}>
        {b.cards.map((c, i) => {
          const owner = c.owner ? findPlayer(players, c.owner) : null
          const open = c.up || !!owner
          return (
            <div key={i} className="relative" style={{ aspectRatio: '100 / 124', perspective: '60rem', opacity: owner && !c.up ? 0.62 : 1, transition: 'opacity .5s .6s' }} aria-label={\`\${cardName(i, b.columns)}\${open ? '' : ', face down'}\`}>
              <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d', transition: 'transform .5s cubic-bezier(.4,.1,.3,1)', transform: open ? 'rotateY(180deg)' : 'none' }}>
                <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden' }}>
                  <CardBack theme={theme} />
                  <span className="absolute inset-x-0 bottom-[9%] text-center font-display text-[1.15rem] font-bold text-star">{cardName(i, b.columns)}</span>
                </div>
                <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', filter: c.up ? 'drop-shadow(0 0 1.2rem #ffffff90)' : 'none' }}>
                  {(c.symbol ?? faces.current[i]) !== undefined && <CardFace symbol={(c.symbol ?? faces.current[i])!} />}
                  {owner && <span className="pop absolute -bottom-1 -right-1 w-[42%] rounded-full" style={{ background: colourOf(owner.colour).hex }}><Avatar avatar={owner.avatar} colour={owner.colour} badge={false} className="w-full" /></span>}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
`;export{e as default};