const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/dist-CK4vWCAc.js","assets/controllers-DEyFi_ts.js","assets/controllers-BHnvGWZW.css","assets/dist-Dk_iAar_.js"])))=>i.map(i=>d[i]);
import{t as e}from"./defineProperty-oY8qjxLG.js";import{Vr as t,bb as n}from"./controllers-DEyFi_ts.js";var r=n({MAX_CODE:()=>c,ProgramError:()=>f,Sandbox:()=>m,loadSandbox:()=>d}),i=50331648,a=2e3,o=700,s=15e5,c=4e5,l=null,u=null,d=()=>u??=Promise.all([t(()=>import(`./dist-CK4vWCAc.js`).then(e=>e.t),__vite__mapDeps([0,1,2])),t(()=>import(`./dist-Dk_iAar_.js`),__vite__mapDeps([3,1,2]))]).then(([e,t])=>e.newQuickJSWASMModuleFromVariant(t)).then(e=>{l=e},e=>{throw u=null,e}),f=class extends Error{},p=`(function () {
  'use strict'
  const { parse, stringify } = JSON
  delete globalThis.Date
  Math.random = () => { throw new Error('Math.random is not available. Use the random that setup, play, leave and step receive.') }
  const fixed = (name, value) => Object.defineProperty(globalThis, name, { value })
  let made = null
  fixed('game', (g) => { if (made) throw new Error('Call game() only once.'); made = g })
  fixed('h', (t, a, ...c) => ({ t: String(t), a: a ?? {}, c: c.flat(9).filter((x) => x !== null && x !== undefined && typeof x !== 'boolean') }))
  const chance = (seed) => {
    let a = seed >>> 0
    const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
    const int = (from, to) => from + Math.floor(next() * (to - from + 1))
    return {
      next, int, die: (sides = 6) => int(1, sides), dice: (n, sides = 6) => Array.from({ length: n }, () => int(1, sides)), pick: (list) => list[int(0, list.length - 1)],
      shuffle: (list) => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = int(0, i); [out[i], out[j]] = [out[j], out[i]] } return out },
    }
  }
  const change = (state, seed, run) => {
    const said = []
    const back = run(state, { random: chance(seed), say: (text, kind, by) => { said.push({ text: String(text), kind: kind ? String(kind) : 'note', by: by ?? null }) } })
    return { state: back && typeof back === 'object' && back.state ? back.state : state, said }
  }
  const see = (state, id) => (made.see ? made.see(state, id) : state)
  const jobs = {
    data: () => { if (!made) throw new Error('The program never calls game({ ... }).'); const has = Object.keys(made).filter((k) => typeof made[k] === 'function'); return { ...made, has } },
    rules: ({ settings }) => made.rules(settings),
    setup: ({ players, settings, seed }) => { const state = made.setup(players, settings, chance(seed)); if (!state || typeof state !== 'object') throw new Error('setup must return the state, an object.'); state.settings ??= settings; return { state } },
    facts: ({ state }) => ({ result: made.result(state) ?? null, turn: made.turn(state) ?? [], wait: made.wait ? made.wait(state) ?? null : null, tally: made.tally ? made.tally(state) ?? {} : {}, progress: made.progress ? made.progress(state) ?? null : null }),
    moves: ({ state, id }) => made.moves(state, id) ?? [],
    allow: ({ state, id, move }) => !!made.allow(state, id, move),
    play: ({ state, id, move, seed }) => change(state, seed, (s, x) => made.play(s, id, move, x)),
    leave: ({ state, id, seed }) => change(state, seed, (s, x) => made.leave(s, id, x)),
    step: ({ state, seed }) => change(state, seed, (s, x) => made.step(s, x)),
    tv: ({ state }) => made.tv(see(state, null)),
    phone: ({ state, id }) => made.phone(see(state, id), id),
    seen: ({ state, id }) => see(state, id),
  }
  return (name, text) => stringify(jobs[name](parse(text))) ?? 'null'
})()`,m=class{constructor(t){if(e(this,`code`,void 0),e(this,`context`,void 0),e(this,`run`,void 0),e(this,`alive`,!1),this.code=t,!l)throw Error(`loadSandbox() must finish first`);if(t.length>4e5)throw new f(`The program is too long. The limit is ${c} characters.`);this.open()}limit(e){let t=Date.now()+e;this.context.runtime.setInterruptHandler(()=>Date.now()>t)}take(e){if(!e.error)return e.value;let t=e.error.consume(e=>this.context.dump(e)),n=typeof t==`string`?t:`${t?.name??`Error`}: ${t?.message??`unknown`}`,r=typeof t==`string`?``:[...(t?.stack??``).matchAll(/at ([^\s(]+)?.*?program\.js:(\d+)/g)].slice(0,3).map(e=>`${e[1]??`code`} line ${e[2]}`).join(`, `);throw new f(`${/interrupted/.test(n)?`It took too long and was stopped. Look for an endless loop`:n}${r?` (${r})`:``}`)}open(){let e=l.newRuntime({memoryLimitBytes:i,maxStackSizeBytes:524288});this.context=e.newContext(),this.alive=!0;try{this.limit(a),this.run=this.take(this.context.evalCode(p,`prelude.js`)),this.take(this.context.evalCode(`(function () { 'use strict'; ${this.code}
})()`,`program.js`)).dispose()}catch(e){throw this.close(),e}}call(e,t={}){this.alive||this.open();let n=this.context;try{this.limit(o);let r=[n.newString(e),n.newString(JSON.stringify(t))],i=this.take(n.callFunction(this.run,n.undefined,...r)).consume(e=>n.getString(e));if(r.forEach(e=>e.dispose()),i.length>s)throw new f(`${e} returned too much data`);return JSON.parse(i)}catch(t){throw this.close(),t instanceof f?t:new f(`${e}: ${t.message}`)}}close(){if(this.alive){this.alive=!1;try{this.run?.alive&&this.run.dispose();let e=this.context.runtime;this.context.dispose(),e.dispose()}catch{}}}};export{r as i,m as n,d as r,f as t};