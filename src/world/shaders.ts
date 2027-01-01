export const pointVertex = /* glsl */ `
  precision highp float;
  attribute vec4 aFrom; attribute vec4 aTo; attribute vec4 aRand;
  uniform float uMix, uTime, uSize, uRush, uLive, uWave, uDraw; uniform vec2 uScan; uniform vec4 uPing;
  uniform vec3 uPointer; uniform vec4 uPulse[3];
  varying float vTint, vGlow;
  void main() {
    // The logo is written from left to right. Every other shape gathers from all sides.
    float d = mix(aRand.x * 0.45, clamp(aTo.x / 6.4 + 0.5, 0.0, 1.0) * 0.5 + aRand.x * 0.1, uDraw);
    float m = smoothstep(d, d + mix(0.55, 0.4, uDraw), uMix);
    vec3 p = mix(aFrom.xyz, aTo.xyz, m);
    vTint = mix(aFrom.w, aTo.w, m);
    float fly = sin(m * 3.14159) ;
    vec3 swirl = vec3(sin(p.y * 1.7 + aRand.y * 6.3), cos(p.z * 1.5 + aRand.z * 6.3), sin(p.x * 1.6 + aRand.w * 6.3));
    p += swirl * fly * (0.55 + aRand.y * 1.1) * (1.0 - uDraw * 0.8);
    float a = fly * (aRand.z - 0.5) * 2.2 * (1.0 - uDraw); float ca = cos(a), sa = sin(a);
    p.xz = mat2(ca, -sa, sa, ca) * p.xz;
    p += vec3(sin(uTime * 0.6 + aRand.y * 40.0), cos(uTime * 0.5 + aRand.z * 40.0), sin(uTime * 0.4 + aRand.w * 40.0)) * 0.022 * uLive;
    p.y += uWave * (sin(p.x * 0.9 + uTime * 0.9) * 0.14 + sin(p.z * 1.3 - uTime * 0.7 + p.x * 0.5) * 0.1);
    vec4 w = modelMatrix * vec4(p, 1.0);
    vGlow = 0.0;
    // A survey plane passes down through the shape
    float off = (p.y - uScan.x) * 5.0; vGlow += exp(-off * off) * uScan.y * 0.9;
    // Rings spread over the map from the base
    float far = distance(p.xy, uPing.xy);
    for (int i = 0; i < 3; i++) { float q = fract(uTime * 0.16 + float(i) / 3.0); float o = (far - q * 5.2) * 6.0; vGlow += exp(-o * o) * (1.0 - q) * uPing.w * 1.2; }
    // The pointer pushes points aside
    vec2 away = w.xy - uPointer.xy; float near = exp(-dot(away, away) * 1.9) * uPointer.z;
    w.xy += normalize(away + 0.0001) * near * 0.2; w.z += near * 0.25; vGlow += near * 0.35;
    // A click sends out a ring
    for (int i = 0; i < 3; i++) {
      vec2 f = w.xy - uPulse[i].xy; float r = length(f), age = uPulse[i].z;
      float ring = exp(-pow((r - age * 7.0) * 1.7, 2.0)) * uPulse[i].w * exp(-age * 1.7);
      w.xy += normalize(f + 0.0001) * ring * 0.2; w.z += ring * 0.35; vGlow += ring * 0.6;
    }
    w.xyz += vec3(w.xy * 0.35, 3.0 * aRand.w) * uRush * (0.4 + aRand.y);
    vec4 mv = viewMatrix * w;
    gl_Position = projectionMatrix * mv;
    float twinkle = 0.75 + 0.25 * sin(uTime * (1.0 + aRand.x * 2.0) + aRand.w * 60.0) * uLive;
    gl_PointSize = uSize * (0.45 + aRand.x * aRand.x * 1.5) * twinkle * (1.0 + vGlow * 0.9 + uRush) / -mv.z;
    vGlow += fly * 0.25;
  }`

export const pointFragment = /* glsl */ `
  precision mediump float;
  uniform vec3 uCool, uWarm; uniform float uAlpha;
  varying float vTint, vGlow;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float s = smoothstep(1.0, 0.0, r); s = s * s * 0.75 + smoothstep(0.42, 0.18, r) * 0.6;
    vec3 c = vTint < 0.5 ? mix(uCool, vec3(0.93, 0.98, 1.0), vTint * 2.0) : mix(vec3(0.93, 0.98, 1.0), uWarm, vTint * 2.0 - 1.0);
    c += vGlow * vec3(0.5, 0.38, 0.25);
    gl_FragColor = vec4(c * s * uAlpha, 1.0);
  }`

export const skyVertex = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }`

/** Background: a glow that follows the shape, and contour lines like a survey map. */
export const skyFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uLow, uHigh, uCool; uniform vec2 uRes, uGlow; uniform float uTime, uScroll, uFlash, uFine; uniform vec4 uPulse[3]; uniform vec2 uView;
  varying vec2 vUv;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  void main() {
    // uFine draws the map smaller on phones, with thinner lines
    vec2 p = vUv * uRes / min(uRes.x, uRes.y) * uFine;
    vec2 w = (vUv - 0.5) * uView;
    float bend = 0.0;
    for (int i = 0; i < 3; i++) { float r = length(w - uPulse[i].xy); bend += exp(-pow((r - uPulse[i].z * 7.0) * 1.4, 2.0)) * uPulse[i].w * exp(-uPulse[i].z * 1.7); }
    float h = noise(p * 1.5 + vec2(uTime * 0.02, -uScroll)) * 0.65 + noise(p * 3.1 - vec2(uTime * 0.015, uScroll * 1.3)) * 0.35 + bend * 0.12;
    float v = h * 11.0, e = fwidth(v);
    float line = 1.0 - smoothstep(0.0, e * 1.4, abs(fract(v) - 0.5) - e * 0.25);
    vec2 g = (vUv - uGlow) * vec2(uRes.x / uRes.y, 1.0);
    float glow = exp(-dot(g, g) * 2.4);
    vec3 c = mix(uLow, uHigh, glow * 0.95 + (h - 0.5) * 0.12);
    c += uCool * line * (0.035 + glow * 0.06 + bend * 0.2) / sqrt(uFine);
    c = mix(c, vec3(0.5, 0.05, 0.04), uFlash * 0.55);
    c += (hash(gl_FragCoord.xy) - 0.5) * 0.018;
    gl_FragColor = vec4(c, 1.0);
  }`
