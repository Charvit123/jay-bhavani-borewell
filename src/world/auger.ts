import * as THREE from 'three'

/** A surface from two parameters between 0 and 1. */
function sheet(nu: number, nv: number, f: (u: number, v: number) => [number, number, number]) {
  const pos: number[] = [], idx: number[] = [], uv: number[] = []
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { pos.push(...f(i / nu, j / nv)); uv.push(i / nu, j / nv) }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + nv + 1
    idx.push(a, b, a + 1, b, b + 1, a + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const LENGTH = 11

/** The auger. Its tip is at the origin and it points down. */
export function makeAuger() {
  const spin = new THREE.Group()
  /** Hides the steel above the head of the rig */
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 99)
  const clippingPlanes = [cut]
  const steel = new THREE.MeshStandardMaterial({ color: '#c9d6da', metalness: 1, roughness: 0.24, side: THREE.DoubleSide, clippingPlanes })
  const edge = new THREE.MeshStandardMaterial({ color: '#ff8a1f', metalness: 0.5, roughness: 0.3, emissive: '#ff6a00', emissiveIntensity: 0.55, side: THREE.DoubleSide, clippingPlanes })
  const turns = 17, R = 0.42, seg = 460
  const radius = (y: number) => R * Math.min(1, 0.3 + y * 0.75)
  const flight = (off: number, r0: number, r1: number) =>
    sheet(seg, 3, (u, v) => {
      const y = 0.18 + u * (LENGTH - 0.2), k = u * turns * 2 * Math.PI
      const rr = r0 + (radius(y) * r1 - r0) * v
      return [Math.cos(k) * rr, y + off - v * 0.05, Math.sin(k) * rr]
    })
  spin.add(new THREE.Mesh(flight(0, 0.08, 1), steel), new THREE.Mesh(flight(-0.06, 0.08, 1), steel))
  // The outer lip, worn bright
  spin.add(new THREE.Mesh(sheet(seg, 2, (u, v) => {
    const y = 0.18 + u * (LENGTH - 0.2), k = u * turns * 2 * Math.PI, rr = radius(y) * 1.012
    return [Math.cos(k) * rr, y - 0.05 - v * 0.075, Math.sin(k) * rr]
  }), edge))
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, LENGTH, 32).translate(0, LENGTH / 2 + 0.15, 0), steel)
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.5, 24).rotateX(Math.PI).translate(0, 0, 0), edge)
  spin.add(shaft, tip)
  for (let i = 0; i < 4; i++) {
    const k = (i * Math.PI) / 2
    spin.add(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 10).rotateX(Math.PI).translate(Math.cos(k) * 0.16, 0.14, Math.sin(k) * 0.16), edge))
  }
  const tilt = new THREE.Group()
  tilt.add(spin)
  return { tilt, spin, cut }
}

/** Soft studio light for the steel: a cool sky, a warm strip and a white strip. */
export function makeLight(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene()
  const add = (color: string, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  s.background = new THREE.Color('#06161c')
  add('#bdf3ff', 7, 1.2, 9, -5, 1, 3)
  add('#ff8d2e', 9, 1.4, 8, 5, 0, 2)
  add('#ffffff', 5, 6, 0.8, 0, 6, 1)
  add('#2aa7ba', 2.4, 7, 7, 0, -1, -7)
  add('#8a6bff', 1.6, 6, 3, 2, -6, 2)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(s, 0.03).texture
  pmrem.dispose()
  return env
}

interface Layer { h: number; a: string; b: string; kind: number }

/** kind: 0 soil, 1 sand, 2 gravel, 3 cracked rock, 4 water */
const layers: Layer[] = [
  { h: 0.9, a: '#3f8f5c', b: '#a5562b', kind: 0 },
  { h: 1.25, a: '#e2793a', b: '#b8431f', kind: 0 },
  { h: 1.1, a: '#ffc36b', b: '#ef8f3a', kind: 1 },
  { h: 1.3, a: '#b26a86', b: '#70426f', kind: 2 },
  { h: 1.7, a: '#6b58b8', b: '#392f7e', kind: 3 },
  { h: 1.7, a: '#3c3f92', b: '#1d2159', kind: 3 },
  { h: 1.5, a: '#18d5e6', b: '#0470a5', kind: 4 },
]
const GAP = 0.34
export const coreHeight = layers.reduce((s, l) => s + l.h + GAP, 0)
const starts = layers.map((_, i) => layers.slice(0, i).reduce((s, l) => s + l.h + GAP, 0))

const coreVertex = /* glsl */ `
  varying vec3 vPos; varying vec3 vNormal2; varying vec3 vView; varying vec2 vUv2;
  void main() {
    vPos = position; vUv2 = uv;
    vNormal2 = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`

const coreFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uA, uB; uniform float uKind, uOn, uTime, uH;
  varying vec3 vPos; varying vec3 vNormal2; varying vec3 vView; varying vec2 vUv2;
  vec2 hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
  vec2 cells(vec2 p) {
    vec2 n = floor(p), f = fract(p); float a = 9.0, b = 9.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j)); vec2 o = hash2(n + g); float d = length(g + o - f);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    return vec2(a, b);
  }
  void main() {
    vec3 n = normalize(vNormal2); if (!gl_FrontFacing) n = -n;
    float ang = atan(vPos.z, vPos.x);
    float rad = length(vPos.xz);
    bool top = abs(vUv2.x + 1.0) < 0.5;
    bool cut = vUv2.x > 1.5;
    vec2 q = top ? vPos.xz * 1.6 : cut ? vec2(rad * 1.8, vPos.y * 1.8) : vec2(ang * 3.0, vPos.y * 1.8);
    float t = clamp(-vPos.y / uH, 0.0, 1.0);
    vec3 c = mix(uA, uB, top ? 0.0 : t);
    float line = 0.0;
    if (uKind < 0.5) { float y = q.y * 4.0 + sin(q.x * 2.0) * 0.35; line = smoothstep(0.1, 0.0, abs(fract(y) - 0.5) - 0.06) * 0.25; }
    else if (uKind < 1.5) { vec2 h = hash2(floor(q * 16.0)); line = step(0.86, h.x) * 0.5; }
    else if (uKind < 2.5) { vec2 e = cells(q * 2.6); line = smoothstep(0.02, 0.12, e.y - e.x) * 0.38 * (0.5 + hash2(floor(q)).x); }
    else if (uKind < 3.5) { vec2 e = cells(q * 1.25); line = smoothstep(0.07, 0.0, e.y - e.x) * 0.9; }
    else { vec2 e = cells(q * 1.7 + vec2(uTime * 0.25, uTime * 0.4)); line = pow(1.0 - clamp(e.y - e.x, 0.0, 1.0), 5.0) * 1.2; }
    float light = 0.42 + 0.58 * clamp(dot(n, normalize(vec3(-0.45, 0.75, 0.6))), 0.0, 1.0);
    float rim = pow(1.0 - clamp(dot(n, vView), 0.0, 1.0), 2.6);
    c *= light * (cut ? 0.78 : 1.0) * mix(0.62, 1.15, uOn);
    c += mix(uA, vec3(1.0), 0.35) * line * (uKind > 2.5 ? mix(0.25, 1.1, uOn) : 0.5);
    c += uA * rim * mix(0.5, 1.5, uOn);
    // The wall of the hole glows where the auger works
    c += vec3(1.0, 0.45, 0.08) * smoothstep(0.78, 0.46, rad) * uOn * 0.9;
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`

const wave = (k: number, r: number, i: number) => (i === 0 ? 0.1 : 0.14) * r * 0.5 * (Math.sin(k * 2 + i * 1.7) + 0.6 * Math.sin(k * 3 - i * 2.3))

/** A stylised core of the earth with a wedge cut out, so the hole can be seen. */
export function makeCore() {
  const group = new THREE.Group()
  const R = 2.3, r0 = 0.52, from = Math.PI * 0.5 + 0.72, sweep = Math.PI * 2 - 1.44
  const slabs = layers.map((l, i) => {
    const P = (k: number, r: number, down: number): [number, number, number] => {
      const a = from + k * sweep
      return [Math.cos(a) * r, wave(a, r, i + (down ? 1 : 0)) - down * l.h, Math.sin(a) * r]
    }
    const faces: [THREE.BufferGeometry, number][] = [
      [sheet(72, 6, (u, v) => P(u, R, v)), 0],
      [sheet(40, 3, (u, v) => P(u, r0, v)), 0],
      [sheet(72, 8, (u, v) => P(u, r0 + (R - r0) * v, 0)), -1],
      [sheet(72, 2, (u, v) => P(u, r0 + (R - r0) * v, 1)), -1],
      [sheet(8, 6, (u, v) => P(0, r0 + (R - r0) * u, v)), 2],
      [sheet(8, 6, (u, v) => P(1, r0 + (R - r0) * u, v)), 2],
    ]
    const material = new THREE.ShaderMaterial({
      vertexShader: coreVertex, fragmentShader: coreFragment, side: THREE.DoubleSide,
      uniforms: { uA: { value: new THREE.Color(l.a) }, uB: { value: new THREE.Color(l.b) }, uKind: { value: l.kind }, uOn: { value: 0 }, uTime: { value: 0 }, uH: { value: l.h } },
    })
    const slab = new THREE.Group()
    for (const [g, mark] of faces) {
      // The first uv number tells the shader which face it paints
      const uv = g.attributes.uv
      for (let k = 0; k < uv.count; k++) uv.setX(k, mark)
      slab.add(new THREE.Mesh(g, material))
    }
    group.add(slab)
    return { slab, material }
  })

  /** depth: how far the tip is below the top, in world units */
  const update = (depth: number, time: number, dt: number) => {
    slabs.forEach(({ slab, material }, i) => {
      const inside = depth > starts[i] - 0.25 && depth < starts[i] + layers[i].h + GAP * 0.5
      const u = material.uniforms
      u.uOn.value += ((inside ? 1 : 0) - u.uOn.value) * (1 - Math.exp(-5 * dt))
      u.uTime.value = time
      const s = 1 + u.uOn.value * 0.07
      slab.scale.set(s, 1, s)
      slab.position.y = -starts[i] + Math.sin(time * 0.8 + i) * 0.03
      slab.rotation.y = Math.sin(time * 0.25 + i * 0.9) * 0.05
    })
  }
  return { group, update }
}
