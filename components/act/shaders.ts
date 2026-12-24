/**
 * The rift: the page's ground cracks along a jagged line and tears open in
 * square cells. The backdrop and the dots share this function, so every dot
 * is always the right colour for the ground behind it.
 */
const rift = /* glsl */ `
  uniform float uRift;
  uniform float uAspect;
  uniform float uCell;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float riftValue(vec2 uv){
    vec2 id = floor(vec2(uv.x * uAspect, uv.y) / uCell);
    float y = id.y * uCell;
    float crack = uAspect * 0.5
      + (h21(vec2(floor(y * 6.0), 3.0)) - 0.5) * 0.26 * min(uAspect, 1.4)
      + (h21(vec2(id.y, 9.0)) - 0.5) * 0.10;
    float d = abs(id.x * uCell - crack) / (uAspect * 0.62);
    return d * 0.74 + h21(id) * 0.16 + h21(floor(id / 3.0) + 7.0) * 0.10;
  }
  float riftOpen(){ return uRift * 1.12 - 0.02; }
`

export const backdropVert = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.999, 1.0); }
`
export const backdropFrag = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uTurn, uAccent;
  ${rift}
  void main(){
    float v = riftValue(vUv), o = riftOpen();
    // Unopened cells stay clear, so the name behind them is torn away with the ground.
    float open = step(v, o) * step(0.0001, uRift);
    vec3 c = uTurn;
    float edge = step(o - 0.035, v) * step(v, o) * step(0.02, uRift) * step(uRift, 0.985);
    c = mix(c, uAccent, edge);
    gl_FragColor = vec4(c * open, open);
  }
`

export const dotsVert = /* glsl */ `
  precision highp float;
  attribute vec4 s0, s1, s2, s3, s4, s5;
  attribute vec4 rnd;
  attribute vec3 tint;
  attribute float idx;

  uniform float uFrom, uTo, uT, uTime, uIntro;
  uniform float uDpr, uUnit;          // uUnit: css px per world unit
  uniform float uDot;                 // sculpture dot, css px
  uniform float uSize0;               // portrait dot, css px
  uniform vec3 uC0, uC1;              // centre xy + scale: hero, work
  uniform mat3 uR0, uR1;              // turn of the shape we leave and the one we enter
  uniform vec2 uPlane;                // half size of the screen, world units
  uniform vec2 uGrid;                 // columns, rows
  uniform mat3 uTilt;
  uniform vec2 uMouse;
  uniform float uPush;
  uniform sampler2D uTex;
  uniform vec3 uInk, uTurnInk, uAccent;
  varying vec3 vCol;
  varying float vA;
  varying float vSq;
  ${rift}

  bool isGrid(float k){ return k > 0.5 && mod(k + 0.5, 2.0) < 1.0; }

  vec4 shape(float k, mat3 R){
    if (isGrid(k)) {
      float c = mod(idx, uGrid.x), r = floor(idx / uGrid.x);
      vec2 uv = (vec2(c, r) + 0.5) / uGrid;
      vec3 p = uTilt * vec3((uv - 0.5) * 2.0 * uPlane, 0.0);
      return vec4(p + vec3(uC1.xy, 0.0), r < uGrid.y ? 1.0 : 0.0);
    }
    vec4 s = k < 0.5 ? s0 : k < 1.5 ? s1 : k < 3.5 ? s2 : k < 5.5 ? s3 : k < 7.5 ? s4 : s5;
    vec3 c = k < 0.5 ? uC0 : uC1;
    return vec4(R * s.xyz * c.z + vec3(c.xy, 0.0), s.w);
  }
  float dotSize(float k, float w){
    if (isGrid(k)) return w * uPlane.x * 2.0 / uGrid.x * uUnit * 0.72;
    return k < 0.5 ? w : abs(w) * uDot;
  }

  void main(){
    float d = rnd.x * 0.42;
    float t = clamp((uT - d) / 0.58, 0.0, 1.0);
    t = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
    vec4 a = shape(uFrom, uR0), b = shape(uTo, uR1);
    vec3 p = mix(a.xyz, b.xyz, t);

    // Burst: dots swing wide of the straight line between the two shapes.
    float mid = sin(t * 3.14159);
    vec3 dir = normalize(rnd.yzw - 0.5 + 1e-4);
    float swirl = mid * (0.18 + rnd.x * 0.5);
    p += dir * swirl;
    p.xy += vec2(-(p.y - uC1.y), p.x - uC1.x) * mid * 0.28;

    // Arrival: from loose dust into the printed dot matrix.
    float it = clamp((uIntro - rnd.y * 0.45) / 0.55, 0.0, 1.0);
    it = 1.0 - pow(1.0 - it, 4.0);
    p += dir * (1.0 - it) * vec3(1.6, 1.1, 1.2);

    float gA = isGrid(uFrom) ? 1.0 - t : 0.0, gB = isGrid(uTo) ? t : 0.0;
    float g = gA + gB;
    p.z += sin(uTime * 0.9 + rnd.z * 40.0) * 0.006 * (1.0 - g);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // The hand parts the dots.
    vec2 sp = gl_Position.xy / gl_Position.w * vec2(uAspect, 1.0);
    vec2 away = sp - uMouse;
    float m = exp(-dot(away, away) * 34.0) * uPush * (1.0 - 0.75 * g) * (uFrom < 0.5 ? step(0.01, t) : 1.0);
    sp += normalize(away + 1e-4) * m * (0.10 + rnd.w * 0.12);
    gl_Position.xy = sp / vec2(uAspect, 1.0) * gl_Position.w;

    vec2 uv = gl_Position.xy / gl_Position.w * 0.5 + 0.5;
    vec3 ink = riftValue(uv) < riftOpen() ? uTurnInk : uInk;

    // The portrait is a halftone: dark tones get big dots on paper, light tones on black.
    float w0 = a.w;
    if (uFrom < 0.5) {
      float bright = step(0.5, dot(ink, vec3(0.333)));
      float tone = mix(1.0 - w0, w0, bright);
      w0 = w0 < 0.0 ? 0.0 : uSize0 * mix(mix(0.2, 0.46, bright), 1.18, mix(smoothstep(0.02, 0.92, tone), pow(tone, 0.8), bright));
    }
    float sz = mix(dotSize(uFrom, w0), dotSize(uTo, b.w), t);
    sz = max(sz, mid * 1.6) * (1.0 + m * 0.5);
    float persp = projectionMatrix[1][1] / gl_Position.w;
    gl_PointSize = max(sz * uDpr * persp, 0.0);

    vec3 ca = a.w < 0.0 && uFrom > 0.5 ? uAccent : ink, cb = b.w < 0.0 ? uAccent : ink;
    // Under the pointer the portrait shows its real colours.
    if (uFrom < 0.5) {
      float near = exp(-dot(away, away) * 6.0) * uPush * (1.0 - t);
      ca = mix(ca, tint, smoothstep(0.25, 0.7, near));
      gl_PointSize = mix(gl_PointSize, w0 > 0.0 ? uSize0 * 1.42 * uDpr * persp : 0.0, smoothstep(0.25, 0.7, near) * step(t, 0.01));
    }
    if (g > 0.0) {
      vec2 gid = vec2(mod(idx, uGrid.x), floor(idx / uGrid.x));
      vec3 tex = texture2D(uTex, (gid + 0.5) / uGrid).rgb;
      if (isGrid(uFrom)) ca = tex;
      if (isGrid(uTo)) cb = tex;
    }
    vCol = mix(ca, cb, t);
    vSq = 0.0;
    vA = min(1.0, gl_PointSize / 1.1) * smoothstep(0.0, 0.25, it);
  }
`
export const dotsFrag = /* glsl */ `
  precision highp float;
  varying vec3 vCol;
  varying float vA;
  uniform float uDots;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float w = fwidth(d);
    float a = (1.0 - smoothstep(0.5 - w * 1.4, 0.5, d)) * vA * uDots;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vCol, a);
  }
`

/** The real screen, printed as dots that grow until the picture is whole. */
export const screenVert = /* glsl */ `
  varying vec2 vUv;
  uniform mat3 uTilt; uniform vec2 uPlane; uniform vec3 uC1;
  void main(){
    vUv = uv;
    vec3 p = uTilt * vec3((uv - 0.5) * 2.0 * uPlane, 0.0) + vec3(uC1.xy, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
export const screenFrag = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uTex; uniform vec2 uGrid; uniform float uSharp;
  void main(){
    vec2 id = floor(vUv * uGrid);
    float d = length(fract(vUv * uGrid) - 0.5);
    float r = mix(0.36, 0.76, smoothstep(0.0, 0.7, uSharp));
    float w = fwidth(d) * step(d, 0.49);
    float a = 1.0 - smoothstep(r - w, r + 0.001, d);
    vec3 dotc = texture2D(uTex, (id + 0.5) / uGrid).rgb;
    vec3 c = mix(dotc, texture2D(uTex, vUv).rgb, smoothstep(0.25, 1.0, uSharp));
    gl_FragColor = vec4(c, max(a, step(0.95, uSharp)) * smoothstep(0.0, 0.06, uSharp));
  }
`
