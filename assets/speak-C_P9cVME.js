var e=`import { soundOn } from '../../ui/sound'

/** Reads a line aloud with the device's own voice, if it has one and the sound is on. Text is never sent anywhere by us. */
export function speak(text: string, { pitch = 1, rate = 1 }: { pitch?: number; rate?: number } = {}) {
  const voice = globalThis.speechSynthesis
  if (!voice || !soundOn()) return
  try {
    voice.cancel()
    const u = new SpeechSynthesisUtterance(text)
    // Only voices that live on this device: some browsers also list voices that work over the internet.
    const own = voice.getVoices().filter((v) => v.localService && v.lang.startsWith('en'))
    if (!own.length) return
    u.voice = own[0]!
    Object.assign(u, { pitch, rate, lang: u.voice.lang })
    voice.speak(u)
  } catch { /* a silent line is still on the screen */ }
}
export const hush = () => globalThis.speechSynthesis?.cancel()
`;export{e as default};