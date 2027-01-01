var e=`import type { Rng } from '../../../shared/rng'
import { shuffle } from '../../../shared/rng'
import { BLANK, CENTER, judge, SIZE, step, type Board, type Tile } from './layout'
import type { CrosscutAction, CrosscutState } from './engine'

/* A modest player for the demo in Planet Forge and for tests. It never plays in a real game. */
export const EVERYDAY = \`AM AN AS AT BE BY DO GO HE HI IF IN IS IT ME MY NO OF ON OR OX SO TO UP US WE ACE ACT ADD AGE AIR ALE ALL AND ANT ANY APE ARE ARM ART ASK ATE AXE BAG BAT BED BEE BET BIG BIT BOW BOX BOY BUS BUT CAN CAP CAR CAT COG COW CRY CUP CUT DAY DEN DEW DIG DIM DOG DOT DRY EAR EAT EGG END EYE FAN FAR FED FIG FIN FIT FIX FLY FOG FOR FOX FUN GEM GET GOT GUM HAT HAY HEN HER HID HIM HIP HIS HOP HOT HOW HUT ICE INK ITS JAM JAR JET JOB JOY KEY KID KIT LAP LAW LEG LET LID LIP LOG LOT LOW MAP MAT MIX MUD MUG NAP NET NEW NOD NOT NOW NUT OAK OAR OAT ODD OIL OLD ONE OUR OUT OWL OWN PAN PAW PEA PEN PET PIE PIN POT PUT RAN RAY RED RIB RIM ROW RUG RUN SAT SAW SAY SEA SEE SET SHE SKY SON SUN TAP TEA TEN THE TIE TIN TOE TOP TOY TRY TWO URN USE VAN VET WAX WAY WEB WET WHO WHY WIG WIN YES YET YOU ZIP ZOO
AREA AUNT BAKE BEAD BEAN BIRD BLUE BOAT BONE CAKE CALM CAVE COAT COIN CORN DEER DOOR DUNE EAST EDGE FARM FERN FIRE FISH FIVE FROG GATE GIFT GLOW GOAT GOLD HILL HOME HORN IDEA IRON JADE JOKE KITE KIWI LACE LAMP LEAF LIME LION MINE MOON NEST NOTE OPAL OVEN PEAR PINE QUIZ RAIN RING ROAD ROSE RUBY SAIL SEED SHIP SNOW SONG STAR TIDE TILE TREE TUNE VASE VINE WAVE WIND WOLF WOOD YARN YEAR ZERO ZONE
AMBER APPLE BEACH BRASS BREAD CLOUD CORAL CRANE DANCE EAGLE EARTH FLAME FRUIT GRAIN GRAPE GREEN HEART HONEY HOUSE HORSE IVORY JEWEL LEMON LIGHT MAPLE MUSIC OCEAN OLIVE ONION PAINT PEARL PIANO PLANT QUEEN QUIET RIVER ROBIN SHELL SHINE STONE STORM SUGAR TABLE TIGER TOAST TRAIN VIOLA WATER WHALE
BRIDGE CANDLE CASTLE COPPER DESERT FOREST GARDEN GARNET ISLAND LANTERN MARBLE ORANGE ORCHARD PLANET RAINBOW SILVER STREAM SUNRISE TRAILED WINDOW WINTER\`.split(/\\s+/)

/** The best of the first dozen plays found, using only the given words, for the main word and everything it touches. */
export function findPlay(board: Board, rack: readonly string[], words: readonly string[], rng: Rng, allowed: (w: string) => boolean = (w) => words.includes(w)) {
  const first = !Object.keys(board).length
  let best: { tiles: Tile[]; score: number } | null = null
  let found = 0
  for (const word of shuffle(rng, words)) {
    for (let at = 0; at < SIZE * SIZE; at++) for (const down of [false, true]) {
      if ((down ? Math.floor(at / SIZE) : at % SIZE) + word.length > SIZE) continue
      const left = [...rack]
      const tiles: Tile[] = []
      let joins = false
      let cell = at
      let fits = true
      for (const letter of word) {
        const there = board[cell]
        if (there) { joins = true; if (there.toUpperCase() !== letter) { fits = false; break } }
        else {
          const i = left.indexOf(letter)
          const k = i >= 0 ? i : left.indexOf(BLANK)
          if (k < 0) { fits = false; break }
          left.splice(k, 1)
          tiles.push({ at: cell, letter, blank: i < 0 })
          joins ||= first ? cell === CENTER : [step(cell, true), step(cell, true, -1), step(cell, false), step(cell, false, -1)].some((c) => c !== null && !!board[c])
        }
        cell += down ? SIZE : 1
      }
      if (!fits || !joins || !tiles.length) continue
      const j = judge(board, tiles)
      if (!j.ok || !j.words.every((w) => allowed(w.word))) continue
      if (!best || j.score > best.score) best = { tiles, score: j.score }
      if (++found >= 12) return best
    }
  }
  return best
}

export function suggest(s: CrosscutState, id: string, rng: Rng): CrosscutAction | null {
  if (s.phase === 'check') return { type: 'start' }
  if (s.phase !== 'turn') return null
  const best = findPlay(s.board, s.racks[id]!, EVERYDAY, rng)
  if (best) return { type: 'play', tiles: best.tiles }
  return s.pouch.length >= s.racks[id]!.length ? { type: 'exchange', letters: s.racks[id]! } : { type: 'pass' }
}
`;export{e as default};