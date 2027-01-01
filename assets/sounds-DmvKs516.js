var e=`import { addSounds } from '../../../ui/sound'

/* Every noise is made on the spot from a few oscillators and hiss. No recordings. */
type Ctx = AudioContext
let hissBuffer: AudioBuffer | null = null
function hiss(c: Ctx) {
  if (hissBuffer?.sampleRate === c.sampleRate) return hissBuffer
  const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return (hissBuffer = b)
}
interface Shape { at?: number; for: number; gain?: number; attack?: number }
function envelope(c: Ctx, { at = 0, for: length, gain = 0.25, attack = 0.01 }: Shape) {
  const g = c.createGain()
  const t = c.currentTime + 0.03 + at
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + Math.min(attack, length * 0.6))
  g.gain.exponentialRampToValueAtTime(0.0001, t + length)
  g.connect(c.destination)
  return { g, t }
}
/** A note that can slide through several pitches and wobble. */
function note(c: Ctx, pitches: number[], s: Shape & { wave?: OscillatorType; wobble?: [rate: number, depth: number]; low?: number }) {
  const { g, t } = envelope(c, s)
  const o = c.createOscillator()
  o.type = s.wave ?? 'sine'
  o.frequency.setValueAtTime(pitches[0]!, t)
  pitches.slice(1).forEach((p, i) => o.frequency.exponentialRampToValueAtTime(p, t + (s.for * (i + 1)) / (pitches.length - 1)))
  if (s.wobble) {
    const [l, d] = [c.createOscillator(), c.createGain()]
    l.frequency.value = s.wobble[0]
    d.gain.value = s.wobble[1]
    l.connect(d).connect(o.frequency)
    l.start(t); l.stop(t + s.for)
  }
  if (s.low) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = s.low; o.connect(f).connect(g) } else o.connect(g)
  o.start(t); o.stop(t + s.for + 0.05)
}
/** Filtered hiss: wind, splashes, hits and breath. */
function air(c: Ctx, sweep: number[], s: Shape & { q?: number; kind?: BiquadFilterType }) {
  const { g, t } = envelope(c, s)
  const n = c.createBufferSource()
  n.buffer = hiss(c)
  n.loop = true
  const f = c.createBiquadFilter()
  f.type = s.kind ?? 'bandpass'
  f.Q.value = s.q ?? 1
  f.frequency.setValueAtTime(sweep[0]!, t)
  sweep.slice(1).forEach((p, i) => f.frequency.exponentialRampToValueAtTime(p, t + (s.for * (i + 1)) / (sweep.length - 1)))
  n.connect(f).connect(g)
  n.start(t, Math.random()); n.stop(t + s.for + 0.05)
}
const times = (n: number, gap: number, run: (at: number, i: number) => void) => { for (let i = 0; i < n; i++) run(i * gap, i) }
const thud = (c: Ctx, at = 0, gain = 0.6) => note(c, [150, 45], { at, for: 0.22, gain })
const bell = (c: Ctx, f: number, at = 0, length = 1.4, gain = 0.16) => [1, 2.76, 5.4].forEach((m, i) => note(c, [f * m, f * m], { at, for: length / (i + 1), gain: gain / (i + 1), attack: 0.004 }))
const pluck = (c: Ctx, f: number, at = 0, length = 0.5, gain = 0.2) => note(c, [f, f * 0.995], { at, for: length, gain, wave: 'triangle', attack: 0.004 })

/** Key, name on the phones, and how to make it. Each lasts under two and a half seconds. */
const NOISES: [string, string, (c: Ctx) => void][] = [
  ['boing', 'Springy boing', (c) => note(c, [180, 420, 200, 340, 240], { for: 0.9, wave: 'triangle', gain: 0.35, wobble: [22, 40] })],
  ['slide-up', 'Slide whistle going up', (c) => note(c, [400, 1700], { for: 0.9, wobble: [7, 14] })],
  ['slide-down', 'Slide whistle going down', (c) => note(c, [1700, 300], { for: 1.1, wobble: [7, 14] })],
  ['raspberry', 'Rude raspberry', (c) => note(c, [110, 85, 95, 60], { for: 1, wave: 'sawtooth', gain: 0.4, wobble: [31, 45], low: 700 })],
  ['tiny-toot', 'Tiny toot', (c) => note(c, [330, 260, 300], { for: 0.3, wave: 'sawtooth', gain: 0.25, wobble: [40, 60], low: 1200 })],
  ['long-toot', 'Regrettably long toot', (c) => note(c, [140, 95, 120, 75, 160], { for: 2.2, wave: 'sawtooth', gain: 0.35, wobble: [24, 40], low: 600 })],
  ['sad-trombone', 'Sad trombone', (c) => [233, 220, 208, 196].forEach((f, i) => note(c, i === 3 ? [f, f * 0.94] : [f, f], { at: i * 0.38, for: i === 3 ? 1 : 0.36, wave: 'sawtooth', gain: 0.2, low: 1100, wobble: [6, i === 3 ? 9 : 2] }))],
  ['fanfare', 'Royal fanfare', (c) => [392, 392, 392, 523, 659, 784].forEach((f, i) => note(c, [f, f], { at: [0, 0.14, 0.28, 0.42, 0.7, 0.98][i]!, for: i === 5 ? 0.9 : 0.26, wave: 'sawtooth', gain: 0.14, low: 2400 }))],
  ['rimshot', 'Rimshot', (c) => { thud(c, 0, 0.4); thud(c, 0.18, 0.5); air(c, [6000, 7000], { at: 0.42, for: 0.7, gain: 0.35, kind: 'highpass' }) }],
  ['drum-roll', 'Drum roll', (c) => { times(28, 0.055, (at, i) => air(c, [1400, 900], { at, for: 0.07, gain: 0.08 + i * 0.008 })); air(c, [5000, 8000], { at: 1.6, for: 0.7, gain: 0.4, kind: 'highpass' }) }],
  ['gong', 'Enormous gong', (c) => { [98, 147, 233, 311].forEach((f, i) => note(c, [f * 1.02, f], { for: 2.4 - i * 0.3, gain: 0.2, attack: 0.02 })); air(c, [900, 300], { for: 1.2, gain: 0.1 }) }],
  ['ding', 'Reception bell', (c) => bell(c, 1318)],
  ['doorbell', 'Doorbell', (c) => { bell(c, 659, 0, 0.9); bell(c, 523, 0.45, 1.3) }],
  ['cuckoo', 'Cuckoo clock', (c) => times(2, 0.85, (at) => { note(c, [784, 784], { at, for: 0.25, gain: 0.22 }); note(c, [622, 622], { at: at + 0.32, for: 0.35, gain: 0.22 }) })],
  ['knock', 'Someone at the door', (c) => [0, 0.2, 0.4, 0.75].forEach((at) => { note(c, [210, 120], { at, for: 0.09, gain: 0.6 }); air(c, [900, 500], { at, for: 0.05, gain: 0.3 }) })],
  ['creak', 'Creaky door', (c) => note(c, [90, 160, 120, 260, 180, 340], { for: 2, wave: 'sawtooth', gain: 0.12, wobble: [17, 60], low: 1800 })],
  ['slam', 'Slamming door', (c) => { thud(c, 0, 0.9); air(c, [600, 120], { for: 0.35, gain: 0.7 }) }],
  ['footsteps', 'Slow footsteps', (c) => times(4, 0.52, (at) => { note(c, [130, 60], { at, for: 0.12, gain: 0.5 }); air(c, [1800, 700], { at: at + 0.05, for: 0.06, gain: 0.12 }) })],
  ['tiptoe', 'Cartoon tiptoeing', (c) => [523, 587, 523, 659, 587, 698].forEach((f, i) => pluck(c, f, i * 0.24, 0.13, 0.25))],
  ['running', 'Running away', (c) => times(14, 0.11, (at, i) => note(c, [260, 110], { at, for: 0.06, gain: 0.45 - i * 0.027 }))],
  ['thunder', 'Thunder', (c) => { air(c, [300, 90, 160, 60], { for: 2.4, gain: 0.9, q: 0.4, attack: 0.06 }); air(c, [2500, 400], { for: 0.3, gain: 0.5 }) }],
  ['wind', 'Howling wind', (c) => air(c, [300, 900, 400, 1100, 350], { for: 2.4, gain: 0.35, q: 7, attack: 0.5 })],
  ['rain', 'Sudden downpour', (c) => air(c, [2500, 5000, 3500], { for: 2.2, gain: 0.25, q: 0.4, attack: 0.5 })],
  ['splash', 'Big splash', (c) => { thud(c, 0, 0.5); air(c, [3500, 700], { for: 1.1, gain: 0.55, q: 0.5 }) }],
  ['drip', 'Dripping tap', (c) => [0, 0.7, 1.4].forEach((at) => note(c, [600, 1500], { at, for: 0.09, gain: 0.3 }))],
  ['bubbles', 'Bubbles', (c) => times(14, 0.13, (at) => { const f = 300 + Math.random() * 600; note(c, [f, f * 2], { at, for: 0.09, gain: 0.22 }) })],
  ['flush', 'Toilet flush', (c) => { air(c, [900, 1600, 700, 250], { for: 2.2, gain: 0.5, q: 0.7, attack: 0.15 }); note(c, [160, 60], { at: 1.5, for: 0.7, gain: 0.2, wobble: [13, 40] }) }],
  ['glug', 'Glug glug glug', (c) => times(5, 0.32, (at, i) => note(c, [180 + i * 25, 420 + i * 40], { at, for: 0.2, gain: 0.35 }))],
  ['burp', 'Hearty burp', (c) => note(c, [95, 150, 110, 80], { for: 0.8, wave: 'sawtooth', gain: 0.45, wobble: [38, 35], low: 520 })],
  ['gulp', 'Nervous gulp', (c) => note(c, [380, 140, 320], { for: 0.3, gain: 0.45 })],
  ['munch', 'Loud munching', (c) => times(6, 0.3, (at) => { air(c, [2600, 1200], { at, for: 0.11, gain: 0.45 }); air(c, [1500, 800], { at: at + 0.12, for: 0.07, gain: 0.25 }) })],
  ['slurp', 'Soup slurp', (c) => air(c, [500, 2600, 900, 3200], { for: 1.2, gain: 0.35, q: 5, attack: 0.1 })],
  ['sneeze', 'Sneeze', (c) => { air(c, [700, 1500], { for: 0.5, gain: 0.12, q: 2, attack: 0.4 }); air(c, [4500, 1200], { at: 0.6, for: 0.45, gain: 0.7, q: 0.7 }); note(c, [420, 180], { at: 0.6, for: 0.25, wave: 'sawtooth', gain: 0.2, low: 1400 }) }],
  ['snore', 'Snoring', (c) => times(2, 1.15, (at) => { note(c, [70, 95, 60], { at, for: 0.6, wave: 'sawtooth', gain: 0.35, wobble: [27, 22], low: 480 }); air(c, [1800, 900], { at: at + 0.65, for: 0.4, gain: 0.12, q: 3, attack: 0.1 }) })],
  ['kiss', 'Sloppy kiss', (c) => { air(c, [900, 3500], { for: 0.35, gain: 0.25, q: 6, attack: 0.25 }); note(c, [500, 1600], { at: 0.36, for: 0.07, gain: 0.4 }) }],
  ['gasp', 'Dramatic gasp', (c) => air(c, [800, 2600], { for: 0.6, gain: 0.4, q: 3, attack: 0.35 })],
  ['giggle', 'Robot giggle', (c) => [900, 760, 880, 740, 860, 700].forEach((f, i) => note(c, [f, f * 0.8], { at: i * 0.13, for: 0.1, wave: 'square', gain: 0.09 }))],
  ['scream', 'Tiny scream', (c) => note(c, [900, 1900, 1700, 1100], { for: 1, wave: 'sawtooth', gain: 0.1, wobble: [16, 90], low: 4000 })],
  ['cluck', 'Offended chicken', (c) => [0, 0.2, 0.4, 0.75].forEach((at, i) => note(c, i === 3 ? [500, 1150, 620] : [620, 420], { at, for: i === 3 ? 0.55 : 0.1, wave: 'sawtooth', gain: 0.16, low: 2600 }))],
  ['quack', 'Quack', (c) => times(2, 0.35, (at) => note(c, [420, 330, 260], { at, for: 0.24, wave: 'sawtooth', gain: 0.25, wobble: [55, 60], low: 2200 }))],
  ['moo', 'Moo', (c) => note(c, [130, 185, 175, 110], { for: 1.7, wave: 'sawtooth', gain: 0.35, low: 620, wobble: [5, 5], attack: 0.2 })],
  ['bark', 'Little dog', (c) => times(3, 0.34, (at) => { note(c, [520, 780, 380], { at, for: 0.15, wave: 'sawtooth', gain: 0.22, low: 2300 }); air(c, [1500, 900], { at, for: 0.1, gain: 0.15 }) })],
  ['meow', 'Demanding cat', (c) => note(c, [480, 860, 780, 420], { for: 1, wave: 'sawtooth', gain: 0.17, low: 1900, wobble: [7, 14], attack: 0.12 })],
  ['frog', 'Frog', (c) => times(3, 0.6, (at) => note(c, [130, 240], { at, for: 0.32, wave: 'square', gain: 0.14, wobble: [42, 60], low: 1200 }))],
  ['mosquito', 'Mosquito', (c) => note(c, [620, 680, 590, 720, 610], { for: 2, wave: 'sawtooth', gain: 0.07, wobble: [28, 22] })],
  ['wolf', 'Lonely wolf', (c) => note(c, [260, 540, 520, 500, 300], { for: 2.2, gain: 0.3, wobble: [5, 9], attack: 0.3 })],
  ['bird', 'Cheerful bird', (c) => times(7, 0.16, (at, i) => note(c, [2300 + (i % 3) * 400, 3400 - (i % 2) * 700], { at, for: 0.1, gain: 0.14 }))],
  ['car-horn', 'Car horn', (c) => [0, 0.35].forEach((at, i) => [370, 466].forEach((f) => note(c, [f, f], { at, for: i ? 0.9 : 0.22, wave: 'square', gain: 0.1, low: 2200 })))],
  ['clown-horn', 'Clown horn', (c) => times(2, 0.42, (at) => note(c, [300, 380, 290], { at, for: 0.28, wave: 'sawtooth', gain: 0.28, low: 1300, wobble: [30, 24] }))],
  ['ship-horn', 'Ship’s horn', (c) => [82, 123].forEach((f) => note(c, [f * 0.96, f, f], { for: 2.2, wave: 'sawtooth', gain: 0.25, low: 480, attack: 0.15 }))],
  ['train', 'Train whistle', (c) => [440, 554, 659].forEach((f) => { note(c, [f, f], { for: 0.5, wave: 'triangle', gain: 0.13, attack: 0.05 }); note(c, [f, f, f * 0.93], { at: 0.65, for: 1.3, wave: 'triangle', gain: 0.13, attack: 0.05 }) })],
  ['siren', 'Police siren', (c) => note(c, [600, 1150, 600, 1150, 600], { for: 2.2, wave: 'triangle', gain: 0.18 })],
  ['engine', 'Car that won’t start', (c) => times(2, 1.05, (at) => note(c, [70, 95, 65, 90, 45], { at, for: 0.85, wave: 'sawtooth', gain: 0.35, wobble: [14, 26], low: 600 }))],
  ['screech', 'Screeching brakes', (c) => { note(c, [1700, 1500, 1250], { for: 1.1, wave: 'sawtooth', gain: 0.09, wobble: [60, 90] }); air(c, [3200, 2000], { for: 1.1, gain: 0.15, q: 4 }) }],
  ['crash', 'Everything falling over', (c) => { thud(c, 0, 0.8); times(9, 0.13, (at, i) => { air(c, [3500 - i * 250, 1200], { at, for: 0.22, gain: 0.35 }); note(c, [900 + Math.random() * 1600, 500], { at, for: 0.12, gain: 0.12, wave: 'triangle' }) }) }],
  ['glass', 'Breaking glass', (c) => { air(c, [6000, 8000], { for: 0.25, gain: 0.5, kind: 'highpass' }); times(11, 0.06, (at) => { const f = 2200 + Math.random() * 3800; note(c, [f, f], { at, for: 0.3, gain: 0.08, attack: 0.002 }) }) }],
  ['explosion', 'Explosion', (c) => { note(c, [120, 28], { for: 1.6, gain: 0.8 }); air(c, [1400, 90], { for: 2, gain: 0.9, q: 0.4, attack: 0.02 }) }],
  ['laser', 'Laser blasts', (c) => times(4, 0.22, (at) => note(c, [2400, 180], { at, for: 0.18, wave: 'sawtooth', gain: 0.14 }))],
  ['ufo', 'Flying saucer', (c) => note(c, [500, 900, 450, 1000, 700], { for: 2.2, gain: 0.25, wobble: [9, 160] })],
  ['teleport', 'Teleporter', (c) => { note(c, [200, 3200], { for: 1, wave: 'triangle', gain: 0.18, wobble: [24, 130] }); bell(c, 1760, 0.95, 0.9, 0.1) }],
  ['computer', 'Computer thinking', (c) => times(12, 0.13, (at) => { const f = 400 + Math.floor(Math.random() * 9) * 170; note(c, [f, f], { at, for: 0.09, wave: 'square', gain: 0.07 }) })],
  ['error', 'Computer saying no', (c) => [0, 0.28].forEach((at) => note(c, [150, 145], { at, for: 0.22, wave: 'square', gain: 0.16, low: 1300 }))],
  ['power-down', 'Power going out', (c) => note(c, [700, 40], { for: 1.7, wave: 'sawtooth', gain: 0.2, low: 1600 })],
  ['typewriter', 'Furious typing', (c) => { times(12, 0.11, (at) => air(c, [3200 + Math.random() * 1500, 1800], { at, for: 0.04, gain: 0.45 })); bell(c, 2100, 1.4, 0.7, 0.12) }],
  ['cash', 'Cash register', (c) => { air(c, [1500, 900], { for: 0.12, gain: 0.4 }); bell(c, 2093, 0.16, 1.1); times(4, 0.07, (at) => air(c, [4500, 3500], { at: at + 0.35, for: 0.05, gain: 0.25 })) }],
  ['tick', 'Ticking clock', (c) => times(5, 0.45, (at, i) => air(c, [i % 2 ? 2200 : 3200, 1800], { at, for: 0.035, gain: 0.6, q: 4 }))],
  ['alarm', 'Alarm clock', (c) => times(3, 0.62, (at) => times(4, 0.09, (b) => note(c, [1980, 1980], { at: at + b, for: 0.06, wave: 'square', gain: 0.1 })))],
  ['harp', 'Dream harp', (c) => [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175].forEach((f, i) => pluck(c, f, i * 0.09, 0.9, 0.14))],
  ['ukulele', 'Tropical strum', (c) => [[262, 330, 392, 440], [262, 330, 392, 440], [220, 294, 349, 440]].forEach((chord, i) => chord.forEach((f, j) => pluck(c, f, i * 0.42 + j * 0.025, 0.55, 0.14)))],
  ['organ', 'Villain’s organ', (c) => [[220, 262, 330], [208, 247, 330], [196, 233, 311, 466]].forEach((chord, i) => chord.forEach((f) => [f, f * 2].forEach((x) => note(c, [x, x], { at: i * 0.42, for: i === 2 ? 1.3 : 0.38, wave: 'square', gain: 0.045, low: 2200 }))))],
  ['choir', 'Heavenly choir', (c) => [262, 330, 392, 523].forEach((f) => [0.996, 1.004].forEach((d) => note(c, [f * d, f * d], { for: 2.3, wave: 'triangle', gain: 0.075, attack: 0.6, wobble: [5, 3] })))],
  ['suspense', 'Dun dun DUN', (c) => [[196, 196], [185, 185], [147, 294, 208]].forEach((chord, i) => chord.forEach((f) => note(c, [f, f], { at: i * 0.42, for: i === 2 ? 1.4 : 0.32, wave: 'sawtooth', gain: 0.17, low: 1300 })))],
  ['kazoo', 'Victorious kazoo', (c) => [392, 440, 494, 587, 494, 587].forEach((f, i) => note(c, [f * 0.97, f], { at: i * 0.19, for: i === 5 ? 0.8 : 0.17, wave: 'sawtooth', gain: 0.13, wobble: [38, 16], low: 3000 }))],
  ['applause', 'Polite applause', (c) => times(60, 0.034, (at) => air(c, [1100 + Math.random() * 1500, 1000], { at, for: 0.045, gain: 0.16 + Math.random() * 0.12, q: 2 }))],
  ['crickets', 'Crickets', (c) => times(4, 0.52, (at) => times(4, 0.055, (b) => note(c, [4300, 4300], { at: at + b, for: 0.04, gain: 0.09 })))],
  ['whip', 'Whip crack', (c) => { air(c, [400, 5000], { for: 0.32, gain: 0.25, q: 2, attack: 0.28 }); air(c, [5000, 1800], { at: 0.33, for: 0.1, gain: 0.9 }) }],
  ['zipper', 'Zipper', (c) => times(20, 0.026, (at, i) => air(c, [1200 + i * 170, 1200 + i * 170], { at, for: 0.022, gain: 0.4, q: 5 }))],
  ['tape', 'Sticky tape', (c) => { air(c, [2400, 3600, 2200, 4200], { for: 0.9, gain: 0.45, q: 1.5 }); air(c, [3000, 900], { at: 0.95, for: 0.06, gain: 0.6 }) }],
  ['balloon', 'Balloon let go', (c) => note(c, [700, 1100, 600, 1300, 420, 150], { for: 1.9, wave: 'sawtooth', gain: 0.14, wobble: [33, 110], low: 3200 })],
  ['pop', 'Pop!', (c) => { note(c, [700, 160], { for: 0.07, gain: 0.7 }); air(c, [2500, 1200], { for: 0.04, gain: 0.5 }) }],
  ['saw', 'Sawing wood', (c) => times(4, 0.5, (at) => { air(c, [900, 1900], { at, for: 0.22, gain: 0.4, q: 2, attack: 0.08 }); air(c, [1700, 800], { at: at + 0.24, for: 0.2, gain: 0.3, q: 2, attack: 0.08 }) })],
  ['hammer', 'Hammering', (c) => times(4, 0.36, (at) => { bell(c, 880, at, 0.22, 0.18); air(c, [2500, 1500], { at, for: 0.04, gain: 0.5 }) })],
  ['whoosh', 'Mighty whoosh', (c) => air(c, [300, 2600, 350], { for: 0.8, gain: 0.6, q: 1.2, attack: 0.35 })],
]
export { NOISES }
/** The event that makes the big screen play a noise. */
export const noiseEvent = (key: string) => \`noise-\${key}\`
/** Each noise is also there as "later-…", which waits for the one before it to end. */
export const loadNoises = () =>
  addSounds(Object.fromEntries(NOISES.flatMap(([key, , run]) => [[noiseEvent(key), run], [\`later-\${noiseEvent(key)}\`, (c: Ctx) => void setTimeout(() => run(c), 2400)]])))
`;export{e as default};