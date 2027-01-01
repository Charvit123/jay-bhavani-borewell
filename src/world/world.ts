import * as THREE from 'three'
import { beatAt, stepMorph, turn, type Beat, type Morph } from '../lib/beats'
import { motionOn, onMotion } from '../lib/motion'
import { stage } from '../lib/stage'
import { coreHeight, makeAuger, makeCore, makeLight } from './auger'
import { look } from './looks'
import { pointFragment, pointVertex, skyFragment, skyVertex } from './shaders'
import { loadLogo, onMap, prepare, rigDrill, rigGround, rigHead, shape } from './shapes'
import { places } from '../data/places'

const raw = (hex: string) => new THREE.Color(hex).convertLinearToSRGB()
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)
const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/** The 3D world behind every page. One canvas, one loop, for the whole visit. */
export async function createWorld(canvas: HTMLCanvasElement) {
  const phone = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches
  const count = phone ? 14000 : 30000
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false })
  renderer.autoClear = false
  renderer.localClippingEnabled = true
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60)
  camera.position.z = 12

  // Background
  const pulses = [0, 1, 2].map(() => new THREE.Vector4(0, 0, 9, 0))
  const sky = {
    uLow: { value: raw('#03181f') }, uHigh: { value: raw('#0a3b47') }, uCool: { value: raw('#4fd2e0') },
    uRes: { value: new THREE.Vector2(1, 1) }, uView: { value: new THREE.Vector2(1, 1) }, uGlow: { value: new THREE.Vector2(0.5, 0.5) },
    uTime: { value: 0 }, uScroll: { value: 0 }, uFine: { value: 1 }, uFlash: { value: 0 }, uPulse: { value: pulses },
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
    uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: 1 }, uRush: { value: 0 }, uLive: { value: 1 }, uWave: { value: 0 }, uDraw: { value: 1 }, uScan: { value: new THREE.Vector2(0, 0) }, uPing: { value: new THREE.Vector4(...onMap(...places.Rajkot), 0, 0) }, uAlpha: { value: 0 },
    uPointer: { value: new THREE.Vector3(0, 0, 0) }, uPulse: { value: pulses }, uCool: { value: raw('#4fd2e0') }, uWarm: { value: raw('#ff9a2b') },
  }
  const points = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: uni, vertexShader: pointVertex, fragmentShader: pointFragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  points.frustumCulled = false
  const holder = new THREE.Group()
  holder.add(points)
  scene.add(holder)

  // Steel and the core
  scene.environment = makeLight(renderer)
  const auger = makeAuger()
  const core = makeCore()
  const shaft = new THREE.Group()
  shaft.add(auger.tilt, core.group)
  core.group.visible = false
  scene.add(shaft)

  let view = { w: 1, h: 1, narrow: false }
  let ratio = 1
  const resize = () => {
    // The canvas is taller than the visible page while a phone shows its address bar.
    // Drawing at any other height would stretch the picture.
    const w = canvas.clientWidth || stage.vw, h = canvas.clientHeight || stage.vh
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const vh = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)
    view = { w: vh * camera.aspect, h: vh, narrow: camera.aspect < 0.95 }
    sky.uRes.value.set(w, h)
    sky.uFine.value = view.narrow ? 2 : 1
    sky.uView.value.set(view.w, view.h)
    uni.uSize.value = h * ratio * (view.narrow ? 0.045 : 0.062)
  }
  // Start sharp, and step down only if the device cannot keep up. Never below one dot per pixel.
  const ceiling = Math.min(window.devicePixelRatio || 1, phone ? 2 : 1.75)
  const steps = [...[1, 1.25, 1.5].filter((r) => r < ceiling), Math.max(1, ceiling)]
  let step = steps.length - 1, skip = 90
  let gaps: number[] = []
  const govern = (ms: number) => {
    if (ms > 250 || skip-- > 0) return
    gaps.push(ms)
    if (gaps.length < 45) return
    const p75 = gaps.sort((a, b) => a - b)[33]
    gaps = []
    const slow = p75 > 21
    if (!slow || step === 0) return
    ratio = steps[--step]
    skip = 30
    resize()
  }

  // What the page asks for
  let beats: (Beat & { side: number; rig: boolean; quiet: boolean; fit: number })[] = []
  let coreEl: HTMLElement | null = null, pin: HTMLElement | null = null
  let override: string | null = null
  const measure = () => {
    beats = [...document.querySelectorAll<HTMLElement>('[data-beat]')].map((el) => {
      const r = el.getBoundingClientRect()
      return { shape: el.dataset.beat!, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, side: el.dataset.side === 'left' ? -1 : 1, rig: 'rig' in el.dataset, quiet: 'quiet' in el.dataset, fit: Number(el.dataset.fit ?? 1) }
    })
    coreEl = document.querySelector('[data-core]')
    pin = document.querySelector('[data-pin]')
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

  measure()
  prepare(beats.map((b) => b.shape), count)
  await loadLogo(count).catch(() => {})
  const lean = { x: 0, y: 0 }
  const hold = { x: 0, y: 0, z: 0, s: 1, yaw: 0, pitch: 0 }
  const drill = { x: 0, y: 0, s: 1, turn: 0 }
  const colours = { low: raw('#03181f'), high: raw('#0a3b47'), cool: raw('#4fd2e0') }
  let rush = 0, y = window.scrollY, turned = 0, lastHue = '', quiet = 0
  let intro = true, drawn = 0
  const spot = new THREE.Vector3()
  let done = () => {}
  const written = new Promise<void>((ok) => { done = ok })

  const poseOf = (name: string, side: number, fit: number) => {
    // Exactly the place and size of the logo picture in the opening
    if (name === 'logo') return { x: 0, y: 0, s: (view.w * (view.narrow ? 0.86 : 0.46)) / 6.4, l: look(name) }
    const l = look(name)
    if (view.narrow) {
      const s = l.wide ? 0.92 : Math.min(0.7, view.w / 6.3) * (l.small ?? 1)
      return { x: 0, y: l.wide ? 0.5 : l.centre ? 0.6 : view.h * 0.2, s, l }
    }
    const s = (l.wide ? 1.15 : Math.min(1.08, view.w / 11.5)) * (l.size ?? 1) * (l.wide ? 1 : fit)
    return { x: l.centre || l.wide ? 0 : side * view.w * (0.235 + (1 - fit) * 0.18), y: l.wide ? 0 : -0.1, s, l }
  }

  const draw = (dt: number, still: boolean, ms = 0) => {
    const t = stage.t
    if (stale) { stale = false; measure() }
    y += (window.scrollY - y) * (still ? 1 : ease(7, dt))
    const at = beatAt(beats, y, stage.vh)
    const A = at ? beats[at.from] : null, B = at ? beats[at.to] : null
    const mix = at ? smooth(clamp(at.mix)) : 0
    const want = intro ? { a: 'logo', b: 'logo', mix: 0 } : override ? { a: override, b: override, mix: 0 } : { a: A?.shape ?? 'dust', b: B?.shape ?? 'dust', mix }
    if (intro) {
      drawn = Math.min(1, drawn + Math.min(ms, 90) / 1900)
      if (drawn === 1) done()
      morph = { a: 'dust', b: 'logo', m: still ? 1 : smooth(drawn) }
    } else if (still) morph = want.mix < 0.5 ? { a: want.a, b: want.a, m: 0 } : { a: want.b, b: want.b, m: 0 }
    else morph = stepMorph(morph, want, dt)
    put(0, from, morph.a)
    put(1, to, morph.b)
    uni.uMix.value = morph.m

    uni.uDraw.value = intro || morph.a === 'logo' ? 1 : 0

    // The depth section: how far the steel is down, and where the ground is
    const r = coreEl?.getBoundingClientRect()
    const solid = !!r && r.top < stage.vh && r.bottom > 0 && !override && !intro
    let depth = 0
    if (r && solid) {
      const p = clamp((y - (r.top + window.scrollY)) / (r.height - stage.vh))
      const enter = clamp(1 - r.top / stage.vh), leave = clamp(r.bottom / stage.vh)
      depth = -1 + smooth(clamp(p / 0.96)) * 0.15 + p * (coreHeight + 0.1)
      drill.s = view.narrow ? Math.min(0.6, view.w / 5.6) : Math.min(0.92, view.w / 13)
      drill.x = view.narrow ? view.w * 0.04 : view.w * 0.2
      drill.y = (view.narrow ? view.h * 0.12 : -0.15) - (1 - enter) * view.h * 0.9 + (1 - leave) * view.h
    }

    // Where the shape stands. In the depth section the rig stands on the ground, over its hole.
    const place = (b: typeof A, name: string) => {
      const q = poseOf(name, b?.side ?? 1, b?.fit ?? 1)
      if (!b?.rig || !solid) return { ...q, z: 0, rig: false }
      const s = drill.s * 0.66, l = { ...q.l, yaw: 0.35, swing: 0, pitch: 0.3 }
      const up = depth * drill.s - rigGround * s, back = rigDrill * s
      return { x: drill.x - back * Math.cos(0.35), y: drill.y + up * Math.cos(0.3) - back * Math.sin(0.35) * -Math.sin(0.3), z: up * Math.sin(0.3) + back * Math.sin(0.35) * Math.cos(0.3), s, l, rig: true }
    }
    const pa = place(A, want.a), pb = place(B, want.b), k = want.mix
    const mixed = (a: number, b: number) => a + (b - a) * k
    // The more the rig belongs to the ground, the less it may lag behind it
    const fixed = (pa.rig ? 1 - k : 0) + (pb.rig ? k : 0)
    const e = still ? 1 : 1 - (1 - ease(5, dt)) * (1 - fixed)
    const yaw = (l: ReturnType<typeof look>) => (l.turn ? (still ? 0.6 : t * l.turn) : (l.yaw ?? 0) + (still ? 0 : Math.sin(t * 0.35) * (l.swing ?? 0)))
    hold.x += (mixed(pa.x, pb.x) - hold.x) * e
    hold.y += (mixed(pa.y, pb.y) - hold.y) * e
    hold.z += (mixed(pa.z, pb.z) - hold.z) * e
    hold.s += (mixed(pa.s, pb.s) - hold.s) * e
    hold.pitch += (mixed(pa.l.pitch ?? 0, pb.l.pitch ?? 0) - hold.pitch) * e
    hold.yaw = turn(hold.yaw, turn(yaw(pa.l), yaw(pb.l), k), e)
    const tilt = still || !stage.mouse || intro ? 0 : 1 - fixed
    lean.x += (stage.px * tilt - lean.x) * ease(4, dt)
    lean.y += (stage.py * tilt - lean.y) * ease(4, dt)
    holder.position.set(hold.x, hold.y, hold.z)
    holder.scale.setScalar(hold.s)
    holder.rotation.set(hold.pitch - lean.y * 0.035, hold.yaw + lean.x * 0.06, 0)
    const water = (n: string) => (n === 'sea' ? 1 : n === 'strata' ? 0.45 : 0)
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
    sky.uGlow.value.set(0.5 + hold.x / view.w, 0.5 + (Math.max(-2, Math.min(2, hold.y)) * 0.8) / view.h)
    sky.uTime.value = still ? 0 : t
    sky.uScroll.value = y / 1400
    sky.uFlash.value *= 1 - ease(2.2, dt)

    // The survey plane, and the rings from the base on the map
    const scan = main.scan
    const t01 = (t * 0.24) % 1
    uni.uScan.value.set(scan ? scan[0] + (scan[1] - scan[0]) * t01 : 0, scan && !still && !intro ? Math.min(1, t01 * 8, (1 - t01) * 6) * Math.abs(1 - 2 * Math.min(k, 1 - k)) : 0)
    const onIndia = (want.a === 'india' ? 1 - k : 0) + (want.b === 'india' ? k : 0)
    uni.uPing.value.w = still ? 0 : onIndia

    // The steel and the ground around it
    core.group.visible = shaft.visible = solid
    const speed = Math.abs(y - turned) / Math.max(stage.vh, 1)
    turned = y
    if (solid) {
      core.group.position.y = depth
      core.update(depth, still ? 0 : t, still ? 1 : dt)
      drill.turn -= still ? 0 : dt * 1.6 + speed * 7
      shaft.position.set(drill.x, drill.y, 0)
      shaft.scale.setScalar(drill.s)
      shaft.rotation.set(0.3, 0, 0)
      auger.spin.rotation.y = drill.turn
      auger.cut.constant = drill.y + (depth + (rigHead - rigGround) * 0.66) * drill.s * Math.cos(0.3)
    }
    // On phones the text slides over the shape, so the shape steps back
    const over = (b: typeof A, l: typeof main) => (view.narrow && !l.wide && b && !b.rig && !override ? clamp((y - b.top) / (stage.vh * 0.36)) : 0)
    const alpha = (b: typeof A, l: typeof main, name: string) => (b?.quiet && !override ? 0.08 : b?.rig ? 0.9 : solid && name !== 'jet' ? 0.5 : l.wide ? 0.75 : 0.95 - over(b, l) * 0.86)
    // There the next shape also waits for the text before it to pass
    const leaving = alpha(A, pa.l, want.a), lit = view.narrow && !fixed ? clamp(k * 2 - 1) : k
    uni.uAlpha.value += (leaving + (alpha(B, pb.l, want.b) - leaving) * lit - uni.uAlpha.value) * (still ? 1 : ease(5, dt))

    // The name beside the base is page text, so it has to follow the point in the world
    if (pin) {
      holder.updateMatrixWorld()
      spot.set(uni.uPing.value.x, uni.uPing.value.y, 0.05).applyMatrix4(holder.matrixWorld).project(camera)
      const show = onIndia * (1 - over(k < 0.5 ? A : B, main)) * (morph.a === 'india' ? 1 - morph.m : morph.b === 'india' ? morph.m : 0)
      pin.style.transform = `translate(${((spot.x + 1) / 2) * canvas.clientWidth}px, ${((1 - spot.y) / 2) * canvas.clientHeight}px)`
      pin.style.opacity = show.toFixed(2)
    }

    // Pointer, clicks and page changes
    const ptr = uni.uPointer.value
    ptr.x += (stage.px * view.w * 0.5 - ptr.x) * ease(10, dt)
    ptr.y += (stage.py * view.h * 0.5 - ptr.y) * ease(10, dt)
    ptr.z += ((stage.pointing && stage.mouse && !still ? 1 : 0) - ptr.z) * ease(4, dt)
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
    draw(dt, false, ms)
    govern(ms)
  }
  ratio = steps[step]
  resize()
  // Draw the steel and the ground once, unseen, so that the phone does not stop to prepare them in the middle of a scroll
  core.group.visible = true
  renderer.render(scene, camera)
  core.group.visible = shaft.visible = false
  const offs = [stage.onFrame(frame), stage.onResize(() => { resize(); stale = true; quiet = 0 }), onMotion(() => { quiet = 0; stale = true })]
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; document.documentElement.classList.add('flat') })
  canvas.addEventListener('webglcontextrestored', () => { dead = false; document.documentElement.classList.remove('flat') })

  let slot = 0
  return {
    /** Settles when the points have finished writing the logo */
    written,
    /** The logo lets go and the page takes over */
    begin() {
      if (!intro) return
      intro = false
      stale = true
      pulses[0].set(0, 0, 0, 1)
      skip = 60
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
      pulses[slot].set((px / canvas.clientWidth - 0.5) * view.w, (0.5 - py / canvas.clientHeight) * view.h, 0, power)
      quiet = 0
    },
    /** Show one shape whatever the scroll position says. null gives control back to the page. */
    show(name: string | null) { override = name; quiet = 0 },
    alarm() { sky.uFlash.value = 1; quiet = 0 },
    dispose() { dead = true; offs.forEach((f) => f()); watch.disconnect(); renderer.dispose() },
  }
}

export type World = Awaited<ReturnType<typeof createWorld>>
