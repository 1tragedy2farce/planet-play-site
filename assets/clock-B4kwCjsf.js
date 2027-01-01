var e=`import { useEffect, useRef, useState } from 'react'
import type { Clock } from '../../shared/protocol'

const now = () => performance.now()
/** Counts down on this device from what the room last said. Null when nothing is running. */
export function useCountdown(clock: Clock | null | undefined): { seconds: number; part: number } | null {
  const [ends, setEnds] = useState(() => (clock ? now() + clock.ms : 0))
  const [, tick] = useState(0)
  useEffect(() => { if (clock) setEnds(now() + clock.ms) }, [clock])
  useEffect(() => {
    if (!clock) return
    const t = setInterval(() => tick((n) => n + 1), 250)
    return () => clearInterval(t)
  }, [clock?.key])
  if (!clock) return null
  const left = Math.max(0, Math.min(clock.of, ends - now()))
  return { seconds: Math.ceil(left / 1000), part: clock.of ? left / clock.of : 0 }
}
/** Runs once just before the time is up, so that what somebody was writing or drawing still gets in. */
export function useLastCall(clock: Clock | null | undefined, send: () => void) {
  const latest = useRef(send)
  latest.current = send
  useEffect(() => {
    if (!clock) return
    const t = setTimeout(() => latest.current(), Math.max(0, clock.ms - Math.min(900, clock.of * 0.15)))
    return () => clearTimeout(t)
  }, [clock?.key])
}
`;export{e as default};