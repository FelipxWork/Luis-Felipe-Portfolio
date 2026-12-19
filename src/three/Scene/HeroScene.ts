import {
  ACESFilmicToneMapping,
  AmbientLight,
  DirectionalLight,
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Timer,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { ModularCore } from '@/three/Objects/ModularCore'

/**
 * Escena del Hero, independiente de React.
 *
 *   createHeroScene(canvas, opts) → { setActive, dispose }
 *
 * - Reflejos realistas con RoomEnvironment + PMREM (sin descargar HDR).
 * - Luz principal blanca con sombra suave + dos luces de borde (ámbar y cian, del resaltado de sintaxis) que siguen al cursor.
 * - Sombra de contacto sobre un plano invisible (ShadowMaterial) para dar profundidad.
 * - Bucle detenido cuando la escena no es visible (setActive(false)) o con reduced motion.
 * - dispose() libera GPU, listeners y observers.
 */
export interface HeroSceneOptions {
  /** Calidad reducida para móviles / equipos modestos. */
  lowPower: boolean
  /** Sin animación continua: se dibuja un único fotograma. */
  reducedMotion: boolean
  /** Interacción con el cursor (solo punteros finos). */
  interactive: boolean
  /** Se llama tras el primer fotograma (para hacer aparecer el canvas). */
  onReady?: () => void
}

export interface HeroSceneHandle {
  setActive: (active: boolean) => void
  dispose: () => void
}

const VIOLET = 0xffb454 // ámbar (funciones)
const BLUE = 0x5ccfe6 // cian (palabras clave)

export function createHeroScene(canvas: HTMLCanvasElement, opts: HeroSceneOptions): HeroSceneHandle {
  const { lowPower, reducedMotion, interactive } = opts

  // ── Renderer ──────────────────────────────────────────────
  const renderer = new WebGLRenderer({
    canvas,
    antialias: !lowPower,
    alpha: true, // fondo transparente: se ve el fondo del sitio
    powerPreference: lowPower ? 'low-power' : 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.5 : 2))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = !lowPower
  renderer.shadowMap.type = PCFShadowMap

  // ── Escena y cámara ───────────────────────────────────────
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 100)
  camera.position.set(0, 0.4, 11)
  camera.lookAt(0, 0, 0)

  // Entorno para reflejos metálicos (se genera en GPU una sola vez).
  const pmrem = new PMREMGenerator(renderer)
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTexture
  scene.environmentIntensity = 0.85
  pmrem.dispose()

  // ── Luces ─────────────────────────────────────────────────
  scene.add(new AmbientLight(0xffffff, 0.15))

  const key = new DirectionalLight(0xffffff, 1.6)
  key.position.set(4, 7, 6)
  key.castShadow = !lowPower
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.radius = 6 // borde de sombra suave
  key.shadow.bias = -0.0008
  key.shadow.normalBias = 0.02
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 })
  scene.add(key)

  const rimViolet = new PointLight(VIOLET, 28, 14, 1.6)
  rimViolet.position.set(-4, 2.5, -2)
  scene.add(rimViolet)

  const rimBlue = new PointLight(BLUE, 22, 14, 1.6)
  rimBlue.position.set(4, -2, -1.5)
  scene.add(rimBlue)

  // ── Objeto principal ──────────────────────────────────────
  const core = new ModularCore({ size: 3, segments: lowPower ? 2 : 3 })
  core.object.rotation.set(0.5, 0.7, 0)
  scene.add(core.object)

  // Sombra de contacto (el plano solo dibuja la sombra).
  let floor: Mesh | null = null
  if (!lowPower) {
    floor = new Mesh(new PlaneGeometry(14, 14), new ShadowMaterial({ opacity: 0.32 }))
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -2.2
    floor.receiveShadow = true
    scene.add(floor)
  }

  // ── Tamaño y composición ─────────────────────────────────
  // Escritorio (contenedor alto, mitad derecha): el objeto sube para no tapar el nombre, que está abajo.
  // Móvil (franja ancha y baja sobre el nombre): centrado.
  let baseY = 0
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (w === 0 || h === 0) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const tall = w / h < 1
    camera.position.z = tall ? 14.5 : 12
    baseY = tall ? 0.9 : 0
    core.object.position.y = baseY
    camera.updateProjectionMatrix()
    if (!running) render()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas)

  // ── Cursor ────────────────────────────────────────────────
  const pointer = { x: 0, y: 0 } // objetivo (-1..1)
  const smooth = { x: 0, y: 0 } // valor amortiguado
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
  }
  if (interactive && !reducedMotion) window.addEventListener('pointermove', onPointerMove, { passive: true })

  // ── Bucle ─────────────────────────────────────────────────
  const timer = new Timer()
  timer.connect(document) // ignora el tiempo en pestañas ocultas
  let running = false
  let readyCalled = false

  const render = () => {
    renderer.render(scene, camera)
    if (!readyCalled) {
      readyCalled = true
      opts.onReady?.()
    }
  }

  const frame = (timestamp: number) => {
    timer.update(timestamp)
    const t = timer.getElapsed()
    // Amortiguación independiente del framerate.
    const k = 1 - Math.exp(-timer.getDelta() * 3)
    smooth.x += (pointer.x - smooth.x) * k
    smooth.y += (pointer.y - smooth.y) * k

    core.object.rotation.y = 0.7 + t * 0.12 + smooth.x * 0.45
    core.object.rotation.x = 0.5 + Math.sin(t * 0.3) * 0.06 - smooth.y * 0.3
    core.object.position.y = baseY + Math.sin(t * 0.6) * 0.08
    core.update(t, smooth)

    // Iluminación dinámica: las luces de borde orbitan despacio y se inclinan hacia el cursor.
    rimViolet.position.set(-4 + smooth.x * 2, 2.5 + Math.sin(t * 0.4) * 0.8 + smooth.y * 1.5, -2)
    rimBlue.position.set(4 + smooth.x * 1.5, -2 + Math.cos(t * 0.35) * 0.8 + smooth.y, -1.5)

    render()
  }

  const setActive = (active: boolean) => {
    if (reducedMotion) return // con reduced motion solo hay fotograma estático
    if (active === running) return
    running = active
    renderer.setAnimationLoop(active ? frame : null)
  }

  resize()
  if (reducedMotion) {
    core.update(1.2) // pose fija con los bloques levemente separados
    render()
  } else {
    setActive(true)
  }

  // ── Limpieza ──────────────────────────────────────────────
  const dispose = () => {
    renderer.setAnimationLoop(null)
    running = false
    window.removeEventListener('pointermove', onPointerMove)
    resizeObserver.disconnect()
    timer.dispose()
    core.dispose()
    if (floor) {
      floor.geometry.dispose()
      ;(floor.material as ShadowMaterial).dispose()
    }
    key.shadow.map?.dispose()
    envTexture.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }

  return { setActive, dispose }
}
