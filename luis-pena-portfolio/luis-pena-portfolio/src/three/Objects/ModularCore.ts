import {
  Color,
  Group,
  InstancedMesh,
  MeshPhysicalMaterial,
  Object3D,
  Quaternion,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

/**
 * Núcleo modular: N×N×N bloques metálicos redondeados que forman un cubo.
 * Los bloques se separan y se vuelven a ensamblar de forma escalonada (una "respiración"),
 * como piezas que se organizan en un sistema.
 *
 * Rendimiento: un único InstancedMesh (1 draw call) y una sola geometría compartida.
 * Polígonos: 19 instancias (retícula 3×3×3 sin esquinas) × ~600 triángulos (segments 3) ≈ 11 k
 * en escritorio; segments 2 en móvil.
 */
export interface ModularCoreOptions {
  /** Bloques por lado (3 → 27 bloques). */
  size?: number
  /** Subdivisiones del redondeo: menos en móvil. */
  segments?: number
}

interface Block {
  base: Vector3 // posición en la retícula
  dir: Vector3 // dirección desde el centro (para la separación)
  phase: number // desfase de la respiración
  spin: Vector3 // eje de un pequeño giro propio
  scale: number // tamaño del bloque según su posición (centros de cara > aristas)
  reach: number // cuánto se separa (las aristas viajan más)
}

export class ModularCore {
  readonly object = new Group()
  private mesh: InstancedMesh
  private blocks: Block[] = []
  private dummy = new Object3D()
  private q = new Quaternion()

  constructor({ size = 3, segments = 3 }: ModularCoreOptions = {}) {
    const unit = 1
    const gap = 0.06
    const step = unit + gap
    const half = (size - 1) / 2

    const geometry = new RoundedBoxGeometry(unit, unit, unit, segments, 0.16)
    // Grafito metálico: suficientemente claro para que se lean los reflejos del entorno.
    const material = new MeshPhysicalMaterial({
      color: new Color('#4a4f5e'),
      metalness: 0.95,
      roughness: 0.3,
      clearcoat: 0.5,
      clearcoatRoughness: 0.35,
    })

    for (let x = 0; x < size; x++) {
      for (let y = 0; y < size; y++) {
        for (let z = 0; z < size; z++) {
          // Cuántas coordenadas están en el borde de la retícula: 3 = esquina, 2 = arista, 1 = centro de cara.
          const edges = [x, y, z].filter((c) => c === 0 || c === size - 1).length
          // Sin esquinas: la silueta deja de ser un cubo cerrado y se lee como una estructura modular.
          if (edges === 3) continue

          const base = new Vector3((x - half) * step, (y - half) * step, (z - half) * step)
          const dir = base.lengthSq() === 0 ? new Vector3() : base.clone().normalize()
          this.blocks.push({
            base,
            dir,
            // Fase según la distancia al centro + un poco de variación: la onda se propaga hacia afuera.
            phase: base.length() * 0.9 + ((x * 7 + y * 13 + z * 5) % 10) * 0.08,
            spin: new Vector3(Math.sin(x + y * 2), Math.cos(z + x), Math.sin(y * 3 + z)).normalize(),
            scale: edges === 2 ? 0.72 : 1,
            reach: edges === 2 ? 0.5 : 0.3,
          })
        }
      }
    }

    this.mesh = new InstancedMesh(geometry, material, this.blocks.length)
    this.mesh.castShadow = true
    this.mesh.receiveShadow = true
    this.object.add(this.mesh)
    this.update(0)
  }

  /**
   * @param t tiempo en segundos
   * @param pointer posición del cursor en coordenadas normalizadas (-1..1); acerca levemente
   *                los bloques del lado hacia el que apunta, dando sensación de profundidad.
   */
  update(t: number, pointer: { x: number; y: number } = { x: 0, y: 0 }) {
    for (let i = 0; i < this.blocks.length; i++) {
      const b = this.blocks[i]!
      // Respiración: 0 (ensamblado) → 1 (separado), con pausa en ambos extremos (curva suave).
      const wave = 0.5 - 0.5 * Math.cos(t * 0.55 - b.phase)
      const eased = wave * wave * (3 - 2 * wave)
      const separation = 0.04 + eased * b.reach

      // Influencia del cursor: los bloques orientados hacia él se adelantan un poco.
      const facing = Math.max(0, b.dir.x * pointer.x + b.dir.y * pointer.y)

      this.dummy.position.copy(b.base).addScaledVector(b.dir, separation + facing * 0.12)
      this.q.setFromAxisAngle(b.spin, eased * 0.18)
      this.dummy.quaternion.copy(this.q)
      this.dummy.scale.setScalar(b.scale)
      this.dummy.updateMatrix()
      this.mesh.setMatrixAt(i, this.dummy.matrix)
    }
    this.mesh.instanceMatrix.needsUpdate = true
  }

  dispose() {
    this.mesh.geometry.dispose()
    ;(this.mesh.material as MeshPhysicalMaterial).dispose()
    this.mesh.dispose()
  }
}
