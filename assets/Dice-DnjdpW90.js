var e=`import { useEffect, useState } from 'react'
import { reducedMotion } from '../../ui/common'

const pips: Record<number, [number, number][]> = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[27, 27], [50, 50], [73, 73]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]],
}
export function Die({ face, className = '' }: { face: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 108" className={className} role="img" aria-label={\`Die showing \${face}\`}>
      <rect y="8" width="100" height="100" rx="24" fill="#B8A9E8" /><rect width="100" height="100" rx="24" fill="#fff" />
      <rect x="6" y="5" width="88" height="86" rx="20" fill="#F1EDFF" />
      {pips[face]!.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={face === 1 ? 14 : 9.5} fill={face === 1 ? '#FF4F62' : '#1A1547'} />)}
    </svg>
  )
}
/** Tumbles through random faces, then lands on the value the server rolled. */
export function RollingDie({ face, rollId, className }: { face: number; rollId: number; className?: string }) {
  const [shown, setShown] = useState(face)
  useEffect(() => {
    if (reducedMotion()) return setShown(face)
    let n = 0
    const t = setInterval(() => { n++; if (n > 6) { clearInterval(t); setShown(face) } else setShown(1 + Math.floor(Math.random() * 6)) }, 85)
    return () => clearInterval(t)
  }, [rollId, face])
  return <span key={rollId} className="tumble inline-block"><Die face={shown} className={className ?? ''} /></span>
}
`;export{e as default};