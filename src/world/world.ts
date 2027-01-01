import * as THREE from 'three'
import { beatAt, stepMorph, type Beat, type Morph } from '../lib/beats'
import { motionOn, onMotion } from '../lib/motion'
import { stage } from '../lib/stage'
import { coreHeight, makeAuger, makeCore, makeLight } from './auger'
import { look } from './looks'
import { pointFragment, pointVertex, skyFragment, skyVertex } from './shaders'
import { loadLogo, shape } from './shapes'

const raw = (hex: string) => new THREE.Color(hex).convertLinearToSRGB()
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)
const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/** The 3D world behind every page. One canvas, one loop, for the whole visit. */
export async function createWorld(canvas: HTMLCanvasElement) {
  const phone = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches
  const count = phone ? 11000 : 30000
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !phone, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false })
  renderer.autoClear = false
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60)
  camera.position.z = 12

  // Background
  const pulses = [0, 1, 2].map(() => new THREE.Vector4(0, 0, 9, 0))
  const sky = {
    uLow: { value: raw('#03181f') }, uHigh: { value: raw('#0a3b47') }, uCool: { value: raw('#4fd2e0') },
    uRes: { value: new THREE.Vector2(1, 1) }, uView: { value: new THREE.Vector2(1, 1) }, uGlow: { value: new THREE.Vector2(0.5, 0.5) },
    uTime: { value: 0 }, uScroll: { value: 0 }, uFlash: { value: 0 }, uPulse: { value: pulses },
  }
  const back = new THREE.Scene()
  back.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: sky, vertexShader: skyVertex, fragmentShader: skyFragment, depthTest: false, depthWrite: false })))

  // Points
  const scene = new THREE.Scene()
  const geo = new THREE.BufferGeometry()
  const from = new THREE.BufferAttribute(new Float32Array(count * 4), 4).setUsage(THREE.DynamicDrawUsage)
  const to = new THREE.BufferAttribute(new Float32Array(count * 4), 4).setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
  geo.setAttribute('aFrom', from).setAttribute('aTo', to)
  geo.setAttribute('aRand', new THREE.BufferAttribute(Float32Array.from({ length: count * 4 }, Math.random), 4))
  const uni = {
    uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: 1 }, uRush: { value: 0 }, uLive: { value: 1 }, uWave: { value: 0 }, uAlpha: { value: 0 },
    uPointer: { value: new THREE.Vector3(0, 0, 0) }, uPulse: { value: pulses }, uCool: { value: raw('#4fd2e0') }, uWarm: { value: raw('#ff9a2b') },
  }
  const points = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: uni, vertexShader: pointVertex, fragmentShader: pointFragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  points.frustumCulled = false
  const holder = new THREE.Group()
  holder.add(points)
  scene.add(holder)

  // Steel and the core
  scene.environment = makeLight(renderer)
  const auger = makeAuger(phone)
  const core = makeCore()
  const shaft = new THREE.Group()
  shaft.add(auger.tilt, core.group)
  core.group.visible = false
  scene.add(shaft)

  let view = { w: 1, h: 1, narrow: false }
  let ratio = 1
  const resize = () => {
    const w = stage.vw, h = stage.vh
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const vh = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)
    view = { w: vh * camera.aspect, h: vh, narrow: camera.aspect < 0.95 }
    sky.uRes.value.set(w, h)
    sky.uView.value.set(view.w, view.h)
    uni.uSize.value = h * ratio * (view.narrow ? 0.05 : 0.062)
  }
  // Start low on phones and step up only what the phone can hold.
  const ceiling = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.75)
  const steps = [0.75, 1, 1.25, 1.5, 1.75].filter((r) => r <= ceiling || r <= 1)
  let step = steps.indexOf(1), top = steps.length - 1, best = Infinity, skip = 30
  let gaps: number[] = []
  const govern = (ms: number) => {
    if (ms > 250 || skip-- > 0) return
    gaps.push(ms)
    if (gaps.length < 45) return
    const p75 = gaps.sort((a, b) => a - b)[33]
    gaps = []
    best = Math.min(best, p75)
    const slow = p75 > 24 || p75 > best * 1.15
    if (slow && step > 0) { top = --step } else if (!slow && step < top) step++
    else return
    ratio = steps[step]
    skip = 30
    resize()
  }

  // What the page asks for
  let beats: (Beat & { side: number; drill: string })[] = []
  let coreEl: HTMLElement | null = null
  let override: string | null = null
  const measure = () => {
    beats = [...document.querySelectorAll<HTMLElement>('[data-beat]')].map((el) => {
      const r = el.getBoundingClientRect()
      return { shape: el.dataset.beat!, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, side: el.dataset.side === 'left' ? -1 : 1, drill: el.dataset.drill ?? 'off' }
    })
    coreEl = document.querySelector('[data-core]')
  }
  let stale = true
  const watch = new ResizeObserver(() => { stale = true })
  watch.observe(document.body)

  let morph: Morph = { a: 'dust', b: 'dust', m: 0 }
  let held = ['', '']
  const put = (slot: number, attr: THREE.BufferAttribute, name: string) => {
    if (held[slot] === name) return
    held[slot] = name
    attr.array.set(shape(name, count))
    attr.needsUpdate = true
  }

  await loadLogo(count).catch(() => {})
  const hold = { x: 0, y: 0, s: 1, yaw: 0, pitch: 0 }
  const drill = { x: 0, y: 9, s: 1, lean: 0, pitch: 0, turn: 0 }
  const colours = { low: raw('#03181f'), high: raw('#0a3b47'), cool: raw('#4fd2e0') }
  let rush = 0, y = window.scrollY, turned = 0, lastHue = '', quiet = 0, skipFrame = false
  let intro = true

  const poseOf = (name: string, side: number) => {
    const l = look(name)
    if (view.narrow) {
      const s = name === 'logo' ? view.w / 7.2 : l.wide ? 0.92 : Math.min(0.7, view.w / 6.3) * (l.size ?? 1)
      return { x: 0, y: l.wide ? 0.5 : l.centre ? 0.6 : view.h * 0.2, s, l }
    }
    const s = (l.wide ? 1.15 : Math.min(1.08, view.w / 11.5)) * (l.size ?? 1)
    return { x: l.centre || l.wide ? 0 : side * view.w * 0.235, y: l.wide ? 0 : -0.1, s, l }
  }

  const draw = (dt: number, still: boolean) => {
    const t = stage.t
    if (stale) { stale = false; measure() }
    y += (window.scrollY - y) * (still ? 1 : ease(7, dt))
    const at = beatAt(beats, y, stage.vh)
    const A = at ? beats[at.from] : null, B = at ? beats[at.to] : null
    const mix = at ? smooth(clamp(at.mix)) : 0
    const want = intro ? { a: 'logo', b: 'logo', mix: 0 } : override ? { a: override, b: override, mix: 0 } : { a: A?.shape ?? 'dust', b: B?.shape ?? 'dust', mix }
    if (still) morph = want.mix < 0.5 ? { a: want.a, b: want.a, m: 0 } : { a: want.b, b: want.b, m: 0 }
    else morph = stepMorph(morph, want, dt)
    put(0, from, morph.a)
    put(1, to, morph.b)
    uni.uMix.value = morph.m

    // Where the shape stands
    const pa = poseOf(want.a, A?.side ?? 1), pb = poseOf(want.b, B?.side ?? 1), k = want.mix
    const mixed = (a: number, b: number) => a + (b - a) * k
    const e = still ? 1 : ease(5, dt)
    const yaw = (l: ReturnType<typeof look>) => (l.turn ? (still ? 0.6 : t * l.turn) : (l.yaw ?? 0) + (still ? 0 : Math.sin(t * 0.35) * (l.swing ?? 0)))
    hold.x += (mixed(pa.x, pb.x) - hold.x) * e
    hold.y += (mixed(pa.y, pb.y) - hold.y) * e
    hold.s += (mixed(pa.s, pb.s) - hold.s) * e
    hold.pitch += (mixed(pa.l.pitch ?? 0, pb.l.pitch ?? 0) - hold.pitch) * e
    const tau = Math.PI * 2, goal = mixed(yaw(pa.l), yaw(pb.l))
    hold.yaw += ((((goal - hold.yaw) % tau) + tau * 1.5) % tau - Math.PI) * e
    const px = still ? 0 : stage.px, py = still ? 0 : stage.py
    holder.position.set(hold.x, hold.y, 0)
    holder.scale.setScalar(hold.s)
    holder.rotation.set(hold.pitch - py * 0.08, hold.yaw + px * 0.14, 0)
    const water = (n: string) => (n === 'sea' ? 1 : n === 'surface' || n === 'strata' ? 0.45 : 0)
    uni.uWave.value = still ? 0 : mixed(water(want.a), water(want.b))

    // Colour follows depth
    const main = k < 0.5 ? pa.l : pb.l
    for (const key of ['low', 'high', 'cool'] as const) colours[key].set(pa.l[key]).lerp(new THREE.Color(pb.l[key]), k).convertLinearToSRGB()
    const c = still ? 1 : ease(3.5, dt)
    sky.uLow.value.lerp(colours.low, c)
    sky.uHigh.value.lerp(colours.high, c)
    sky.uCool.value.lerp(colours.cool, c)
    uni.uCool.value.copy(sky.uCool.value)
    if (main.low !== lastHue) {
      lastHue = main.low
      document.documentElement.style.setProperty('--bg', main.low)
      document.documentElement.style.setProperty('--hi', main.high)
      document.documentElement.style.setProperty('--cool', main.cool)
    }
    sky.uGlow.value.set(0.5 + hold.x / view.w, 0.5 + (hold.y * 0.8) / view.h)
    sky.uTime.value = still ? 0 : t
    sky.uScroll.value = y / 1400
    sky.uFlash.value *= 1 - ease(2.2, dt)

    // The auger and the core
    const wish = { x: view.narrow ? 0.6 : view.w * 0.2, y: view.h * 0.5 + 3, s: 1, lean: -0.2, pitch: 0 }
    let solid = false
    const r = coreEl?.getBoundingClientRect()
    if (r && r.top < stage.vh && r.bottom > 0 && !override && !intro) {
      const room = r.height - stage.vh
      const p = clamp((y - (r.top + window.scrollY)) / room)
      const enter = clamp(1 - r.top / stage.vh), leave = clamp(r.bottom / stage.vh)
      const s = view.narrow ? Math.min(0.62, view.w / 5.1) : Math.min(0.95, view.w / 13)
      const depth = -1.1 + smooth(clamp(p / 0.96)) * 0.25 + p * (coreHeight + 0.1)
      solid = true
      wish.x = view.narrow ? view.w * 0.13 : view.w * 0.2
      wish.y = (view.narrow ? view.h * 0.12 : -0.15) + (1 - enter) * -view.h * 0.9 + (1 - leave) * view.h
      wish.s = s; wish.lean = 0; wish.pitch = 0.3
      core.group.position.y = depth
      core.update(depth, still ? 0 : t, still ? 1 : dt)
      // The section moves at the speed of the page, so the steel must not lag behind it
      drill.x = wish.x; drill.y = wish.y; drill.s = s; drill.lean = 0; drill.pitch = 0.3
    } else if (!intro && !override && (A?.drill === 'hero' || B?.drill === 'hero')) {
      const out = A?.drill === 'hero' && B?.drill !== 'hero' ? k : B?.drill === 'hero' && A?.drill !== 'hero' ? 1 - k : 0
      wish.x = view.narrow ? 0.55 : view.w * 0.2
      wish.y = (view.narrow ? 0.05 : -1.15) + out * view.h * 1.1
      wish.s = view.narrow ? 0.85 : 1.25
      wish.lean = view.narrow ? -0.3 : -0.36
    }
    core.group.visible = solid
    const g = still ? 1 : ease(3.4, dt)
    for (const key of ['x', 'y', 's', 'lean', 'pitch'] as const) drill[key] += (wish[key] - drill[key]) * g
    const speed = Math.abs(y - turned) / Math.max(stage.vh, 1)
    turned = y
    drill.turn -= still ? 0 : dt * 0.9 + speed * 9
    shaft.visible = drill.y < view.h * 0.5 + 2.5
    shaft.position.set(drill.x + px * 0.06, drill.y, 0)
    shaft.scale.setScalar(drill.s)
    shaft.rotation.set(drill.pitch, 0, drill.lean)
    auger.spin.rotation.y = drill.turn
    holder.visible = !solid || hold.s > 0
    // On phones the text slides over the shape, so the shape steps back
    const over = view.narrow && !main.wide && B && !override ? clamp((y - B.top) / (stage.vh * 0.42)) : 0
    uni.uAlpha.value += ((solid && want.b !== 'jet' ? 0.5 : main.wide ? 0.75 : 0.95 - over * 0.78) - uni.uAlpha.value) * (still ? 1 : ease(3, dt))

    // Pointer, clicks and page changes
    const ptr = uni.uPointer.value
    ptr.x += (stage.px * view.w * 0.5 - ptr.x) * ease(10, dt)
    ptr.y += (stage.py * view.h * 0.5 - ptr.y) * ease(10, dt)
    ptr.z += ((stage.pointing && !still ? 1 : 0) - ptr.z) * ease(4, dt)
    for (const q of pulses) q.z += dt
    rush *= 1 - ease(3, dt)
    uni.uRush.value = still ? 0 : rush
    uni.uTime.value = still ? 0 : t
    uni.uLive.value = still ? 0 : 1

    renderer.clear()
    renderer.render(back, camera)
    renderer.render(scene, camera)
  }

  let dead = false
  const frame = (dt: number, ms: number) => {
    if (dead || document.hidden) return
    const still = !motionOn()
    if (still) {
      // Nothing drifts, so draw only when something changed
      if (Math.abs(window.scrollY - y) < 0.5 && !stale && quiet++ > 20) return
      if (Math.abs(window.scrollY - y) >= 0.5) quiet = 0
      draw(0.1, true)
      return
    }
    // A resting phone saves battery with half the frames
    const busy = Math.abs(window.scrollY - y) > 1 || stage.pointing || morph.m % 1 > 0.01 || rush > 0.01
    quiet = busy ? 0 : quiet + dt
    if (phone && quiet > 3) {
      skipFrame = !skipFrame
      if (skipFrame) return
      draw(dt * 2, false)
      return
    }
    draw(dt, false)
    govern(ms)
  }
  ratio = steps[step]
  resize()
  const offs = [stage.onFrame(frame), stage.onResize(() => { resize(); stale = true; quiet = 0 }), onMotion(() => { quiet = 0; stale = true })]
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; document.documentElement.classList.add('flat') })
  canvas.addEventListener('webglcontextrestored', () => { dead = false; document.documentElement.classList.remove('flat') })

  let slot = 0
  return {
    /** The logo lets go and the page takes over */
    begin() {
      if (!intro) return
      intro = false
      stale = true
      drill.y = view.h * 0.5 + 7
      pulses[0].set(0, 0, 0, 1.4)
    },
    /** New page: points rush past while the next shape is found */
    travel() {
      stale = true
      quiet = 0
      if (!intro) rush = 1
      y = 0
    },
    /** Shockwave from a place on the screen, in pixels */
    pulse(px: number, py: number, power = 1) {
      slot = (slot + 1) % 3
      pulses[slot].set((px / stage.vw - 0.5) * view.w, (0.5 - py / stage.vh) * view.h, 0, power)
      quiet = 0
    },
    /** Show one shape whatever the scroll position says. null gives control back to the page. */
    show(name: string | null) { override = name; quiet = 0 },
    alarm() { sky.uFlash.value = 1; quiet = 0 },
    dispose() { dead = true; offs.forEach((f) => f()); watch.disconnect(); renderer.dispose() },
  }
}

export type World = Awaited<ReturnType<typeof createWorld>>
