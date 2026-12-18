import { useEffect, useRef } from 'react'
import { pointer, prefersReducedMotion } from '../lib/store'

// WebGL water surface for the opening screen. Above the waterline it draws the
// sky; below it, the canvas is transparent so the page's own underwater colour
// shows through, with moving caustics on top. Scrolling raises the waterline
// past the top of the screen: the "dive". The cursor makes ripples.

const VERT = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uLine;    // waterline, 0 = top of screen, 1 = bottom
uniform float uFade;    // caustics fade-out after the dive
uniform float uDive;    // 1 while the waterline is crossing the top
uniform vec2 uMouse;    // pixels, top-left origin
uniform float uRipple;  // ripple strength

#define TAU 6.28318530718

float caustic(vec2 uv, float t) {
  vec2 p = mod(uv * TAU, TAU) - 250.0;
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

float hash(float n) { return fract(sin(n) * 43758.5453); }

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uv = frag / uRes;            // 0..1, y down
  float aspect = uRes.x / uRes.y;
  vec2 q = vec2(uv.x * aspect, uv.y);
  float t = uTime;

  // Cursor ripple, spreading out in rings.
  vec2 m = vec2(uMouse.x / uRes.y, uMouse.y / uRes.y);
  float d = distance(q, m);
  float ripple = sin(d * 70.0 - t * 9.0) * exp(-d * 7.0) * uRipple;

  // Layered waves along the waterline.
  float wave = 0.016 * sin(q.x * 5.0 + t * 1.2)
             + 0.008 * sin(q.x * 11.0 - t * 1.9)
             + 0.004 * sin(q.x * 23.0 + t * 2.6)
             + ripple * 0.012;
  float line = uLine + wave;

  if (uv.y < line) {
    // Sky
    vec3 top = vec3(0.965, 0.985, 0.975);
    vec3 low = vec3(0.86, 0.94, 0.935);
    vec3 col = mix(top, low, smoothstep(0.0, max(line, 0.01), uv.y));
    float sun = exp(-distance(q, vec2(0.5 * aspect, -0.15)) * 2.2);
    col += vec3(1.0, 0.98, 0.9) * sun * 0.12;
    // Glints on the surface just above the line.
    float edge = 1.0 - smoothstep(0.0, 0.012, line - uv.y);
    col = mix(col, vec3(1.0), edge * 0.55);
    gl_FragColor = vec4(col, 1.0);
    return;
  }

  // Under water: transparent, with light effects only.
  float below = uv.y - line;
  vec2 cuv = q * 1.6 + vec2(ripple * 0.04, t * 0.02);
  float c = caustic(cuv, t * 0.35 + 23.0);
  float depthFade = 1.0 - smoothstep(0.0, 0.9, below);
  float a = clamp(c, 0.0, 1.0) * 0.32 * mix(0.35, 1.0, depthFade) * uFade;

  // Bright underside of the surface.
  float underside = exp(-below * 70.0);
  a += underside * 0.45;

  // Bubbles bursting upward as you dive in.
  float bubbles = 0.0;
  for (int k = 0; k < 18; k++) {
    float fk = float(k);
    float bx = hash(fk * 3.1) * aspect;
    float speed = 0.25 + hash(fk * 7.7) * 0.5;
    float by = 1.1 - fract(t * speed * 0.35 + hash(fk * 1.3));
    float r = 0.006 + hash(fk * 5.3) * 0.016;
    float dd = distance(q, vec2(bx + sin(t * 2.0 + fk) * 0.01, by));
    bubbles += smoothstep(r, r * 0.7, dd) - smoothstep(r * 0.7, r * 0.45, dd) * 0.6;
  }
  a += bubbles * 0.7 * uDive;

  gl_FragColor = vec4(vec3(1.0) * a, a);
}
`

export default function WaterSurface() {
  const ref = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const canvas = ref.current
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true })
    if (!gl) return

    const compile = (type, src) => {
      const s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
      return s
    }
    let prog
    try {
      prog = gl.createProgram()
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog))
    } catch (e) {
      console.warn('Water surface disabled:', e)
      return
    }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    const u = Object.fromEntries(
      ['uRes', 'uTime', 'uLine', 'uFade', 'uDive', 'uMouse', 'uRipple'].map((n) => [n, gl.getUniformLocation(prog, n)]),
    )
    document.documentElement.classList.add('has-gl')

    let dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    let ripple = 0
    let last = { x: pointer.x, y: pointer.y }
    let raf
    const start = performance.now()
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      const hero = document.querySelector('.hero')
      const h = hero ? hero.offsetHeight : window.innerHeight
      const p = window.scrollY / h
      // Nothing left to draw once we're well under.
      if (p > 1.3) {
        canvas.style.visibility = 'hidden'
        return
      }
      canvas.style.visibility = 'visible'
      const moved = Math.hypot(pointer.x - last.x, pointer.y - last.y)
      last = { x: pointer.x, y: pointer.y }
      ripple = Math.min(1, ripple * 0.96 + moved * 0.004)

      const line = 0.8 - p * 1.25
      const dive = Math.exp(-Math.pow((line + 0.05) / 0.22, 2))
      gl.uniform2f(u.uRes, canvas.width, canvas.height)
      gl.uniform1f(u.uTime, (now - start) / 1000)
      gl.uniform1f(u.uLine, line)
      gl.uniform1f(u.uFade, 1 - Math.min(1, Math.max(0, (p - 0.8) / 0.5)))
      gl.uniform1f(u.uDive, dive)
      gl.uniform2f(u.uMouse, pointer.x * dpr, pointer.y * dpr)
      gl.uniform1f(u.uRipple, ripple)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.documentElement.classList.remove('has-gl')
    }
  }, [])

  return <canvas ref={ref} className="water" aria-hidden="true" />
}
