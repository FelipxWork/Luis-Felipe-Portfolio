/**
 * Punto único de GSAP: registra los plugins una vez y reexporta.
 * Importar siempre desde aquí, nunca desde 'gsap' directamente, para no olvidar el registro.
 *
 * Reparto de responsabilidades de animación:
 *   - GSAP (+ ScrollTrigger, SplitText): todo lo que depende del tiempo o del scroll
 *     (entrada del Hero, revelado de títulos, línea del Proceso, parallax).
 *   - Motion: estados de componentes (transición de ruta, menú móvil, cursor, botones magnéticos).
 *   - Un mismo elemento nunca lo animan los dos.
 */
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

gsap.defaults({ ease: 'expo.out', duration: 1.1 })

/** Condiciones para gsap.matchMedia(): las animaciones solo se crean si el usuario no pidió reducir movimiento. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
export const DESKTOP = '(min-width: 768px)'

export { gsap, ScrollTrigger, SplitText, useGSAP }
