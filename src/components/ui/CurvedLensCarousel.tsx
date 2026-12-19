import * as React from 'react'

/**
 * Carrusel de imágenes visto a través de una lente curva (adaptado de "3d-curved-carousel").
 * Todas las tarjetas se dibujan en un único <canvas> WebGL: la central se ve plana y, cuanto más se
 * aleja del centro, más se estira y se curva, con una ligera aberración cromática en el borde.
 * Arrastrar, deslizar, flechas del teclado o los botones; se asienta con un muelle y es infinito.
 *
 * Cambios respecto al original:
 * - Tarjetas horizontales (capturas de pantalla 16:10) con `ratio` configurable.
 * - Sin fuente incrustada: usa la tipografía display del sitio (--font-display).
 * - Textos de interfaz por props (bilingüe) y una acción por diapositiva (enlace al proyecto).
 * - Toque/clic sin arrastre sobre la tarjeta central o Enter → onOpen(índice).
 * - El lienzo es decorativo (aria-hidden); el texto y los enlaces son HTML accesible.
 */

export type LensSlide = {
  title: string
  /** Línea pequeña sobre el título (p. ej. la categoría). */
  kicker?: string
  /** Una línea corta bajo el título. */
  caption?: string
  /** URL de la imagen (mismo origen o con CORS). */
  image: string
  alt?: string
  /** Contenido accionable bajo el texto (p. ej. un enlace). */
  action?: React.ReactNode
}

export type CurvedLensCarouselProps = {
  slides: LensSlide[]
  /** Etiqueta pequeña, arriba a la izquierda; también nombre accesible de la región. */
  label: string
  /** Indicación arriba a la derecha (p. ej. "Arrastra para explorar"). */
  hint?: string
  prevLabel: string
  nextLabel: string
  /** Curvatura de las tarjetas exteriores. 0 = plano. */
  bend?: number
  /** Alto ÷ ancho de cada tarjeta. 0.625 = 16:10. */
  ratio?: number
  background?: string
  ink?: string
  accent?: string
  /** Altura del escenario (longitud definida). */
  height?: string
  className?: string
  onChange?: (index: number) => void
  onOpen?: (index: number) => void
}

/** Envuelve cualquier índice en 0..n-1. */
function wrap(i: number, n: number): number {
  return n > 0 ? ((i % n) + n) % n : 0
}

/** Distancia con signo de la diapositiva i a la posición, por el camino más corto en un bucle de n. */
function offsetOf(i: number, pos: number, n: number): number {
  if (n <= 0) return 0
  return wrap(i - pos + n / 2, n) - n / 2
}

/** Dónde se detiene un lanzamiento: la diapositiva entera más cercana, como mucho a `max`. */
function restFor(pos: number, velocity: number, max = 3): number {
  return Math.round(pos + Math.max(-max, Math.min(max, velocity * 0.18)))
}

/** Un paso de un muelle con amortiguación crítica. */
function springStep(pos: number, vel: number, target: number, dt: number, omega = 11): [number, number] {
  const a = (target - pos) * omega * omega - vel * 2 * omega
  const v = vel + a * dt
  return [pos + v * dt, v]
}

/** Tamaño de tarjeta en px para un escenario de w × h. */
function cardSize(w: number, h: number, ratio: number): [number, number] {
  const cw = Math.min(w < 640 ? w * 0.78 : w * 0.36, (h * 0.5) / ratio)
  return [Math.round(cw), Math.round(cw * ratio)]
}

function pad2(n: number): string {
  return n < 10 ? '0' + n : String(n)
}

const VERT =
  'attribute vec2 aPos;' +
  'uniform vec2 uRes;uniform vec2 uSize;uniform float uX;uniform float uBend;uniform float uVel;uniform float uIntro;uniform float uLift;' +
  'varying vec2 vUv;varying float vX;' +
  'void main(){' +
  'vec2 p=vec2(uX+(aPos.x-.5)*uSize.x,(aPos.y-.5)*uSize.y);' +
  'p.y-=(1.-uIntro)*uSize.y*.9;' +
  'vec2 n=p/(uRes*.5);' +
  'float x=clamp(n.x,-1.4,1.4);' +
  'n.y*=1.+uBend*x*x;' +
  'n.y+=uVel*.05*sin(aPos.x*3.14159)*(aPos.y-.5);' +
  'n.x*=1.-.06*uBend*x*x;n.y+=uLift;' +
  'vUv=aPos;vX=x;' +
  'gl_Position=vec4(n,0.,1.);}'

const FRAG =
  'precision highp float;' +
  'uniform sampler2D uTex;uniform vec2 uSize;uniform float uAspect;uniform float uVel;uniform float uIntro;uniform float uShift;uniform float uReady;' +
  'varying vec2 vUv;varying float vX;' +
  'float box(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}' +
  'void main(){' +
  'float a=uSize.x/uSize.y;vec2 uv=vUv-.5;' +
  'if(uAspect>a)uv.x*=a/uAspect;else uv.y*=uAspect/a;' +
  'uv=uv/1.06+.5;uv.x+=uShift;' +
  'float ca=(.0012+.0045*vX*vX)*(1.+abs(uVel)*1.2);' +
  'vec3 c=vec3(texture2D(uTex,uv+vec2(ca,0.)).r,texture2D(uTex,uv).g,texture2D(uTex,uv-vec2(ca,0.)).b);' +
  'c=mix(vec3(.08,.1,.13),c,uReady);' +
  'c*=1.-.5*min(1.,vX*vX);' +
  'float d=box((vUv-.5)*uSize,uSize*.5,14.);' +
  'float rim=smoothstep(-5.,0.,d);' +
  'c+=rim*.10;' +
  'c+=.05*smoothstep(.55,1.,vUv.y)*(1.-abs(vX));' +
  'float al=smoothstep(.75,-.75,d)*uIntro;' +
  'gl_FragColor=vec4(c*al,al);}'

const CSS =
  '.clc-root{position:relative;width:100%;overflow:hidden;isolation:isolate;outline:none;user-select:none;-webkit-user-select:none}' +
  '.clc-root:focus-visible{box-shadow:inset 0 0 0 2px var(--clc-accent)}' +
  '.clc-glow{position:absolute;inset:-20%;background:radial-gradient(45% 38% at 50% 42%,color-mix(in srgb,var(--clc-accent) 10%,transparent),transparent 70%);pointer-events:none}' +
  '.clc-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y}' +
  '.clc-canvas:active{cursor:grabbing}' +
  '.clc-top{position:absolute;left:clamp(20px,4vw,48px);right:clamp(20px,4vw,48px);top:clamp(18px,3vw,32px);display:flex;justify-content:space-between;align-items:center;gap:16px;font-family:var(--font-mono);font-size:12px;color:var(--clc-ink);opacity:.7;pointer-events:none}' +
  '.clc-top b{font-weight:500;color:var(--clc-accent)}' +
  '.clc-copy{position:absolute;left:clamp(20px,4vw,48px);bottom:clamp(22px,4vw,44px);max-width:min(620px,62%);color:var(--clc-ink);pointer-events:none}' +
  '.clc-kicker{display:block;font-family:var(--font-mono);font-size:12px;color:var(--clc-accent);margin-bottom:10px}' +
  '.clc-title{font-family:var(--font-display);font-weight:650;font-stretch:84%;font-size:clamp(40px,6.4vw,96px);line-height:.92;letter-spacing:-.03em;margin:0;display:block}' +
  '.clc-ch{display:inline-block;transform:translateY(105%) rotate(6deg);opacity:0;transition:transform .9s cubic-bezier(.2,.9,.1,1),opacity .6s ease}' +
  '.clc-line{display:block;overflow:hidden;padding-bottom:.06em}' +
  '.clc-in .clc-ch{transform:none;opacity:1}' +
  '.clc-cap{display:block;margin-top:14px;font-size:15px;line-height:1.55;opacity:0;transform:translateY(10px);transition:opacity .7s ease .25s,transform .7s cubic-bezier(.2,.9,.1,1) .25s;max-width:46ch}' +
  '.clc-in .clc-cap{opacity:.72;transform:none}' +
  '.clc-action{margin-top:18px;opacity:0;transition:opacity .6s ease .4s;pointer-events:auto}' +
  '.clc-in .clc-action{opacity:1}' +
  '.clc-ctl{position:absolute;right:clamp(20px,4vw,48px);bottom:clamp(22px,4vw,44px);display:flex;flex-direction:column;align-items:flex-end;gap:16px;color:var(--clc-ink)}' +
  '.clc-count{font-family:var(--font-mono);font-size:12px;font-variant-numeric:tabular-nums;opacity:.8}' +
  '.clc-count i{font-style:normal;opacity:.45}' +
  '.clc-bar{width:132px;height:2px;border-radius:2px;background:color-mix(in srgb,var(--clc-ink) 16%,transparent);overflow:hidden}' +
  '.clc-bar>span{display:block;height:100%;width:100%;background:var(--clc-accent);transform-origin:0 50%;transition:transform .7s cubic-bezier(.2,.9,.1,1)}' +
  '.clc-btns{display:flex;gap:10px}' +
  '.clc-btn{width:46px;height:46px;border-radius:999px;display:grid;place-items:center;color:var(--clc-ink);cursor:pointer;' +
  'background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.14);' +
  'box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 10px 30px -10px rgba(0,0,0,.7);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);' +
  'transition:transform .35s cubic-bezier(.3,1.6,.5,1),background .3s ease,border-color .3s ease}' +
  '.clc-btn:hover{transform:translateY(-2px) scale(1.06);border-color:color-mix(in srgb,var(--clc-accent) 60%,transparent)}' +
  '.clc-btn:active{transform:scale(.94)}' +
  '.clc-btn:focus-visible{outline:2px solid var(--clc-accent);outline-offset:3px}' +
  '.clc-btn svg{width:18px;height:18px}' +
  '.clc-fallback{position:absolute;left:50%;top:40%;width:min(80vw,640px);aspect-ratio:16/10;transform:translate(-50%,-50%);object-fit:cover;border-radius:14px;max-width:none}' +
  '@media (max-width:640px){.clc-copy{max-width:calc(100% - 40px);bottom:96px}.clc-title{font-size:40px}.clc-ctl{flex-direction:row;align-items:center;left:20px;justify-content:space-between}.clc-bar{width:96px}.clc-top span{display:none}}' +
  '@media (prefers-reduced-motion:reduce){.clc-ch,.clc-cap,.clc-bar>span,.clc-btn,.clc-action{transition:opacity .2s ease}.clc-ch{transform:none}.clc-cap{transform:none}}'

function shader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type) as WebGLShader
  gl.shaderSource(s, src)
  gl.compileShader(s)
  return s
}

/** Rejilla de (segX × segY) cuadrados como triángulos, posiciones 0..1. */
function grid(segX: number, segY: number): Float32Array {
  const out: number[] = []
  for (let y = 0; y < segY; y++)
    for (let x = 0; x < segX; x++) {
      const x0 = x / segX,
        x1 = (x + 1) / segX,
        y0 = y / segY,
        y1 = (y + 1) / segY
      out.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1)
    }
  return new Float32Array(out)
}

function Chars({ text, base }: { text: string; base: number }) {
  return (
    <>
      {text.split(' ').map((word, w, all) => (
        <React.Fragment key={w}>
          <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
            {word.split('').map((ch, i) => (
              <span
                key={i}
                className="clc-ch"
                style={{ transitionDelay: base + (all.slice(0, w).join(' ').length + i) * 24 + 'ms' }}
              >
                {ch}
              </span>
            ))}
          </span>
          {w < all.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </>
  )
}

/** Bloque de texto: se monta de nuevo por diapositiva y se activa en el fotograma siguiente. */
function Copy({ slide, shown }: { slide: LensSlide; shown: boolean }) {
  const [on, setOn] = React.useState(false)
  React.useEffect(() => {
    if (!shown) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true)))
    return () => cancelAnimationFrame(id)
  }, [shown])
  return (
    <div className={'clc-copy' + (on ? ' clc-in' : '')} aria-live="polite">
      {slide.kicker ? <span className="clc-kicker">{slide.kicker}</span> : null}
      <h3 className="clc-title">
        <span className="sr-only">{slide.title}</span>
        <span className="clc-line" aria-hidden="true">
          <Chars text={slide.title} base={60} />
        </span>
      </h3>
      {slide.caption ? <span className="clc-cap">{slide.caption}</span> : null}
      {slide.action ? <div className="clc-action">{slide.action}</div> : null}
    </div>
  )
}

export function CurvedLensCarousel({
  slides,
  label,
  hint,
  prevLabel,
  nextLabel,
  bend = 0.5,
  ratio = 0.625,
  background = 'transparent',
  ink = '#ece6d6',
  accent = '#ffb454',
  height = '100svh',
  className,
  onChange,
  onOpen,
}: CurvedLensCarouselProps) {
  const n = slides.length
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const [index, setIndex] = React.useState(0)
  const [shown, setShown] = React.useState(false)
  const [noGL, setNoGL] = React.useState(false)
  const api = React.useRef<{ go: (dir: number) => void; current: () => number }>({ go: () => {}, current: () => 0 })
  const onChangeRef = React.useRef(onChange)
  const onOpenRef = React.useRef(onOpen)
  React.useEffect(() => {
    onChangeRef.current = onChange
    onOpenRef.current = onOpen
  })

  React.useEffect(() => {
    const canvas = canvasRef.current
    const root = rootRef.current
    if (!canvas || !root || n === 0) return
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: true, alpha: true })
    if (!gl) {
      setNoGL(true)
      setShown(true)
      return
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const prog = gl.createProgram() as WebGLProgram
    gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setNoGL(true)
      setShown(true)
      return
    }
    gl.useProgram(prog)
    const mesh = grid(36, 12)
    const buf = gl.createBuffer() as WebGLBuffer
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const at = (k: string) => gl.getUniformLocation(prog, k)
    const u = {
      uRes: at('uRes'),
      uSize: at('uSize'),
      uX: at('uX'),
      uBend: at('uBend'),
      uVel: at('uVel'),
      uIntro: at('uIntro'),
      uAspect: at('uAspect'),
      uShift: at('uShift'),
      uReady: at('uReady'),
      uLift: at('uLift'),
    }
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)

    let disposed = false
    const tex = slides.map((s) => {
      const t = gl.createTexture() as WebGLTexture
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([21, 29, 39, 255]))
      const params: [number, number][] = [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ]
      for (const [p, v] of params) gl.texParameteri(gl.TEXTURE_2D, p, v)
      const entry = { t, aspect: 1.6, ready: false }
      const img = new Image()
      if (!s.image.startsWith('data:')) img.crossOrigin = 'anonymous'
      img.decoding = 'async'
      img.onload = () => {
        if (disposed) return
        gl.bindTexture(gl.TEXTURE_2D, t)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        entry.aspect = img.naturalWidth / img.naturalHeight
        entry.ready = true
        kick()
      }
      img.src = s.image
      return entry
    })

    let W = 1,
      H = 1,
      cw = 1,
      ch = 1,
      gap = 1
    let pos = 0,
      vel = 0,
      target = 0
    let intro = reduced.matches ? 1 : 0
    let introStart = -1
    let dragging = false,
      dragX = 0,
      dragPos = 0,
      lastX = 0,
      lastT = 0,
      flick = 0,
      moved = 0
    let raf = 0,
      last = 0,
      visible = true,
      current = 0

    const resize = (w: number, h: number) => {
      W = Math.max(1, w)
      H = Math.max(1, h)
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ;[cw, ch] = cardSize(W, H, ratio)
      gap = cw * 0.1
      gl.viewport(0, 0, canvas.width, canvas.height)
      kick()
    }

    const draw = () => {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(u.uRes, W, H)
      gl.uniform2f(u.uSize, cw, ch)
      gl.uniform1f(u.uBend, bend)
      gl.uniform1f(u.uVel, reduced.matches ? 0 : Math.max(-1, Math.min(1, vel * 0.12)))
      gl.uniform1f(u.uLift, W < 640 ? 0.32 : 0.2)
      const step = cw + gap
      for (let i = 0; i < n; i++) {
        const tx = tex[i]
        if (!tx) continue
        const d = offsetOf(i, pos, n)
        const x = d * step
        if (Math.abs(x) > W * 0.5 + step * 1.5) continue
        const t = Math.max(0, Math.min(1, (intro - Math.abs(d) * 0.12) / 0.6))
        const e = 1 - Math.pow(1 - t, 3)
        gl.bindTexture(gl.TEXTURE_2D, tx.t)
        gl.uniform1f(u.uX, x)
        gl.uniform1f(u.uIntro, e)
        gl.uniform1f(u.uAspect, tx.aspect)
        gl.uniform1f(u.uReady, tx.ready ? 1 : 0)
        gl.uniform1f(u.uShift, Math.max(-0.04, Math.min(0.04, -d * 0.03)))
        gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 2)
      }
    }

    const frame = (now: number) => {
      raf = 0
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      if (intro < 1) {
        if (introStart < 0) introStart = now
        intro = Math.min(1.5, (now - introStart) / 1100)
        if (intro >= 1.5) intro = 1
      }
      if (!dragging) {
        if (reduced.matches) {
          pos = target
          vel = 0
        } else [pos, vel] = springStep(pos, vel, target, dt)
      }
      const idx = wrap(Math.round(pos), n)
      if (idx !== current) {
        current = idx
        setIndex(idx)
        onChangeRef.current?.(idx)
      }
      draw()
      const settled =
        !dragging && Math.abs(target - pos) < 0.0005 && Math.abs(vel) < 0.001 && (intro >= 1 || reduced.matches)
      if (settled) {
        pos = target
        draw()
        last = 0
      } else if (visible) raf = requestAnimationFrame(frame)
    }

    function kick() {
      if (!raf && visible && !disposed) raf = requestAnimationFrame(frame)
    }

    api.current.go = (dir: number) => {
      target = Math.round(target) + dir
      kick()
    }
    api.current.current = () => current

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      dragging = true
      dragX = lastX = e.clientX
      lastT = e.timeStamp
      dragPos = pos
      flick = 0
      moved = 0
      canvas.setPointerCapture(e.pointerId)
      kick()
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      const step = cw + gap
      const dts = Math.max(1, e.timeStamp - lastT) / 1000
      flick = flick * 0.6 + (-(e.clientX - lastX) / step / dts) * 0.4
      vel = flick
      moved = Math.max(moved, Math.abs(e.clientX - dragX))
      lastX = e.clientX
      lastT = e.timeStamp
      pos = dragPos - (e.clientX - dragX) / step
      kick()
    }
    const onUp = (e: PointerEvent) => {
      if (!dragging) return
      dragging = false
      // Un toque sin arrastre sobre la tarjeta central abre el proyecto.
      if (moved < 6 && e.type === 'pointerup') {
        const rect = canvas.getBoundingClientRect()
        const px = e.clientX - rect.left - W / 2
        if (Math.abs(px) < cw / 2) {
          onOpenRef.current?.(current)
          return
        }
        target = Math.round(pos) + Math.sign(px)
        kick()
        return
      }
      target = restFor(pos, flick)
      vel = flick
      kick()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== root) return
      if (e.key === 'ArrowRight') api.current.go(1)
      else if (e.key === 'ArrowLeft') api.current.go(-1)
      else if (e.key === 'Enter') onOpenRef.current?.(current)
      else return
      e.preventDefault()
    }
    const onMotion = () => kick()

    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
    root.addEventListener('keydown', onKey)
    reduced.addEventListener('change', onMotion)

    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect
      if (r) resize(r.width, r.height)
    })
    ro.observe(root)
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false
      if (visible) {
        setShown(true)
        kick()
      }
    })
    io.observe(root)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      root.removeEventListener('keydown', onKey)
      reduced.removeEventListener('change', onMotion)
      for (const t of tex) gl.deleteTexture(t.t)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
    }
  }, [n, slides, bend, ratio])

  const slide = slides[index] ?? slides[0]
  if (!slide) return null
  const vars = { height, background, '--clc-ink': ink, '--clc-accent': accent } as React.CSSProperties

  return (
    <div
      ref={rootRef}
      className={'clc-root' + (className ? ' ' + className : '')}
      style={vars}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <style>{CSS}</style>
      <div className="clc-glow" aria-hidden="true" />
      <canvas ref={canvasRef} className="clc-canvas" aria-hidden="true" />
      {noGL ? <img className="clc-fallback" src={slide.image} alt={slide.alt ?? slide.title} /> : null}
      <div className="clc-top" aria-hidden="true">
        <b>{label}</b>
        {hint ? <span>{hint}</span> : null}
      </div>
      <Copy key={index} slide={slide} shown={shown} />
      <div className="clc-ctl">
        <span className="clc-count">
          {pad2(index + 1)} <i>/ {pad2(n)}</i>
        </span>
        <span className="clc-bar" aria-hidden="true">
          <span style={{ transform: 'scaleX(' + (index + 1) / n + ')' }} />
        </span>
        <div className="clc-btns">
          <button type="button" className="clc-btn" aria-label={prevLabel} onClick={() => api.current.go(-1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="clc-btn" aria-label={nextLabel} onClick={() => api.current.go(1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
