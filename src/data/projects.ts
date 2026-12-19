import type { Locale } from '@/i18n/context'
import type { ProjectSlug } from './projectSlugs'

/**
 * Proyectos.
 * Fuente de cada dato: documentación y código de cada proyecto en C:\xampp\htdocs
 *   - EQUIPBIO LIMA → EQUIPBIO_LIMA/LEEME.txt (versión 5)
 *   - GALLETÉ K&A   → Gallete/README_MEJORAS.md
 *   - KYZENT        → Odontologias/docs (KYZENT DENTAL: 01-analisis, 02-arquitectura, 03-estado)
 *   - SURTIDENT     → surtident_app_hostinger_v6.zip (módulos del panel y páginas)
 * `null` = pendiente de confirmar por Luis Felipe: la interfaz no muestra ese bloque.
 * No añadir funcionalidades que no existan en el código.
 */
export type ProjectStatus = 'in-progress' | 'completed' | 'paused'

export type Localized = Record<Locale, string>

export interface ProjectImage {
  src: string // ruta en /public/projects/<slug>/
  alt: Localized
  width: number
  height: number
}

export interface Project {
  /** Debe existir en PROJECT_SLUGS (projectSlugs.ts) para entrar en el sitemap. */
  slug: ProjectSlug
  name: string
  category: Localized
  summary: Localized
  status: ProjectStatus | null
  problem: Localized | null
  objective: Localized | null
  solution: Localized | null
  features: Localized[]
  stack: string[]
  images: ProjectImage[]
  demoUrl: string | null
  repoUrl: string | null
  /** Tono (0–360) de la luz de la portada generada mientras no haya capturas reales. */
  hue: number
}

export const projects: Project[] = [
  {
    slug: 'equipbio-lima',
    name: 'EQUIPBIO LIMA',
    category: { es: 'Gestión de equipos biomédicos', en: 'Biomedical equipment management' },
    summary: {
      es: 'Sistema orientado a la gestión de mantenimiento, reparación y documentación de equipos biomédicos y odontológicos.',
      en: 'System for managing the maintenance, repair and documentation of biomedical and dental equipment.',
    },
    status: null,
    problem: null,
    objective: null,
    solution: {
      es: 'Una plataforma web con dos partes: una página pública que la empresa administra sin tocar código, y un portal privado con paneles para administrador, auxiliar y cliente donde se gestionan clientes, equipos, mantenimientos, calibraciones y toda su documentación.',
      en: 'A web platform in two parts: a public website the company manages without touching code, and a private portal with admin, assistant and client dashboards to manage clients, equipment, maintenance, calibrations and all their documentation.',
    },
    features: [
      {
        es: 'Página pública con productos, galería de trabajos (fotos y videos), reseñas y contacto por WhatsApp, editable desde el panel.',
        en: 'Public website with products, a work gallery (photos and videos), reviews and WhatsApp contact, editable from the dashboard.',
      },
      {
        es: 'Paneles separados para administrador, auxiliar y cliente; acceso con correo o nombre de usuario.',
        en: 'Separate dashboards for admin, assistant and client; sign-in with email or username.',
      },
      {
        es: 'Registro de clientes por sedes, cada una con nueve carpetas documentales (calibraciones, hojas de vida, reportes, protocolos…).',
        en: 'Clients registered by site, each with nine document folders (calibrations, equipment records, reports, protocols…).',
      },
      {
        es: 'Inventario de equipos con marca, modelo, serie y ubicación.',
        en: 'Equipment inventory with brand, model, serial number and location.',
      },
      {
        es: 'Mantenimientos programados con evidencia en fotos o PDF; al cerrar un preventivo se programa el siguiente automáticamente.',
        en: 'Scheduled maintenance with photo or PDF evidence; closing a preventive task automatically schedules the next one.',
      },
      {
        es: 'Calibraciones con certificado y generación de informes por equipo y por mantenimiento.',
        en: 'Calibrations with certificates, and reports per device and per maintenance job.',
      },
    ],
    stack: ['PHP', 'MySQL', 'JavaScript', 'HTML', 'CSS', 'Chart.js'],
    images: [
      {
        src: '/projects/equipbio-lima/portada.jpg',
        alt: {
          es: 'Página pública de EQUIPBIO LIMA: portada con servicios, productos y acceso al portal de clientes.',
          en: 'EQUIPBIO LIMA public website: home page with services, products and client portal access.',
        },
        width: 1440,
        height: 900,
      },
    ],
    demoUrl: null,
    repoUrl: null,
    hue: 195,
  },
  {
    slug: 'gallete-ka',
    name: 'GALLETÉ K&A',
    category: { es: 'Tienda en línea y gestión comercial', en: 'Online store & commerce management' },
    summary: {
      es: 'Proyecto de software enfocado en la gestión comercial de un negocio.',
      en: 'Software project focused on the commercial management of a business.',
    },
    status: null,
    problem: null,
    objective: null,
    solution: {
      es: 'Una tienda web para un negocio de galletas: catálogo, carrito, pedido guiado con factura y envío del pedido por WhatsApp, cuentas de cliente y panel de administración.',
      en: 'An online store for a cookie business: catalogue, cart, guided checkout with an invoice and the order sent via WhatsApp, customer accounts and an admin dashboard.',
    },
    features: [
      {
        es: 'Un solo carrito compartido entre páginas, con panel lateral, contador y sincronización entre pestañas.',
        en: 'A single cart shared across pages, with a side panel, counter and sync between browser tabs.',
      },
      {
        es: 'Pedido en tres pasos: revisión, entrega y pago (domicilio o recogida; Nequi o efectivo) y factura con número y fecha.',
        en: 'Three-step checkout: review, delivery and payment (delivery or pickup; Nequi or cash) and a numbered, dated invoice.',
      },
      {
        es: 'Envío del pedido por WhatsApp e impresión de la factura en PDF.',
        en: 'Order sent via WhatsApp and invoice printable as PDF.',
      },
      {
        es: 'Registro con reglas de contraseña en vivo y recuperación por correo con enlace de un solo uso, vencimiento y límite de solicitudes.',
        en: 'Sign-up with live password rules, and email password recovery with single-use, expiring links and rate limiting.',
      },
      {
        es: 'Perfil de usuario, cambio de contraseña, reseñas y centro legal.',
        en: 'User profile, password change, reviews and a legal centre.',
      },
    ],
    stack: ['PHP', 'MySQL', 'JavaScript', 'HTML', 'CSS', 'PHPMailer'],
    images: [
      {
        src: '/projects/gallete-ka/portada.jpg',
        alt: {
          es: 'Página de inicio de la tienda Galleté K&A con la mascota de la marca y acceso al menú.',
          en: 'Galleté K&A store home page with the brand mascot and a link to the menu.',
        },
        width: 1440,
        height: 900,
      },
      {
        src: '/projects/gallete-ka/inicio-sesion.jpg',
        alt: {
          es: 'Pantalla de inicio de sesión de Galleté K&A.',
          en: 'Galleté K&A sign-in screen.',
        },
        width: 1440,
        height: 900,
      },
    ],
    demoUrl: null,
    repoUrl: null,
    hue: 32,
  },
  {
    slug: 'kyzent',
    name: 'KYZENT',
    category: { es: 'Software y automatización', en: 'Software & automation' },
    summary: {
      es: 'Iniciativa de desarrollo de software y automatización de procesos empresariales.',
      en: 'Software development and business process automation initiative.',
    },
    status: 'in-progress',
    problem: null,
    objective: null,
    solution: {
      es: 'Dentro de KYZENT se desarrolla KYZENT DENTAL, una plataforma web para consultorios odontológicos: cada consultorio tiene su página pública con reserva de citas, y un panel para gestionar agenda, pacientes, servicios y equipo. KYZENT administra los consultorios desde un panel propio.',
      en: 'KYZENT is building KYZENT DENTAL, a web platform for dental practices: each practice gets a public page with online booking and a dashboard for schedule, patients, services and staff. KYZENT manages all practices from its own admin panel.',
    },
    features: [
      {
        es: 'Reserva pública paso a paso sin crear cuenta, con enlace seguro para consultar o cancelar la cita.',
        en: 'Step-by-step public booking without an account, with a secure link to view or cancel the appointment.',
      },
      {
        es: 'Disponibilidad calculada con horarios por profesional, bloqueos, márgenes entre citas y festivos de Colombia.',
        en: 'Availability computed from per-professional hours, blocks, buffers between appointments and Colombian holidays.',
      },
      {
        es: 'Protección contra reservas dobles, probada con diez solicitudes simultáneas.',
        en: 'Double-booking protection, tested with ten simultaneous requests.',
      },
      {
        es: 'Agenda por día, semana y mes; roles de propietario, profesional y asistente; datos aislados por consultorio.',
        en: 'Day, week and month schedule; owner, professional and assistant roles; data isolated per practice.',
      },
      {
        es: 'Panel de administración con verificación en dos pasos obligatoria, registro de pagos y suspensión de consultorios.',
        en: 'Admin panel with mandatory two-factor authentication, payment records and practice suspension.',
      },
      {
        es: '49 pruebas automatizadas. Pendiente: despliegue en producción y correo real.',
        en: '49 automated tests. Pending: production deployment and live email.',
      },
    ],
    stack: ['Laravel', 'PHP', 'MySQL', 'Tailwind CSS', 'Alpine.js', 'Vite', 'FullCalendar', 'Chart.js', 'PHPUnit'],
    images: [
      {
        src: '/projects/kyzent/portada.jpg',
        alt: {
          es: 'Página principal de KYZENT DENTAL: la agenda del consultorio en línea.',
          en: 'KYZENT DENTAL home page: the practice schedule, online.',
        },
        width: 1440,
        height: 900,
      },
    ],
    demoUrl: null,
    repoUrl: null,
    hue: 262,
  },
  {
    slug: 'surtident',
    name: 'SURTIDENT',
    category: { es: 'Comercio y servicio técnico odontológico', en: 'Dental commerce & technical service' },
    summary: {
      es: 'Proyecto relacionado con soluciones digitales, automatización y gestión comercial.',
      en: 'Project around digital solutions, automation and commerce management.',
    },
    status: null,
    problem: null,
    objective: null,
    solution: {
      es: 'Una tienda en línea de productos y equipos odontológicos con pago en línea, unida a un panel que reúne ventas, inventario y el servicio técnico de los equipos.',
      en: 'An online store for dental products and equipment with online payment, connected to a dashboard that brings together sales, inventory and equipment technical service.',
    },
    features: [
      {
        es: 'Catálogo, carrito y pago en línea con PayU.',
        en: 'Catalogue, cart and online payment through PayU.',
      },
      {
        es: 'Inicio de sesión con Google y paneles para administrador, cliente, ingeniero y auxiliar.',
        en: 'Google sign-in and dashboards for admin, client, engineer and assistant.',
      },
      {
        es: 'Pedidos, pagos, cupones, promociones, productos, categorías, marcas e inventario con movimientos y existencias mínimas.',
        en: 'Orders, payments, coupons, promotions, products, categories, brands and inventory with stock movements and minimum levels.',
      },
      {
        es: 'Servicio técnico: solicitudes, órdenes de trabajo, cotizaciones, agenda técnica, mantenimientos, diagnósticos, repuestos e historial por equipo.',
        en: 'Technical service: requests, work orders, quotes, technician schedule, maintenance, diagnostics, spare parts and per-device history.',
      },
      {
        es: 'PQRS, registro de autorizaciones de datos personales, roles y permisos, y auditoría de acciones.',
        en: 'Customer requests (PQRS), personal-data consent records, roles and permissions, and an action audit log.',
      },
    ],
    stack: ['PHP', 'MySQL', 'JavaScript', 'HTML', 'CSS', 'Chart.js', 'PayU', 'Google OAuth'],
    images: [
      {
        src: '/projects/surtident/portada.jpg',
        alt: {
          es: 'Portada con el logo de Surtident y un resumen de la tienda y el servicio técnico (imagen de marca, no captura del sistema).',
          en: 'Cover with the Surtident logo and a summary of the store and technical service (brand image, not a system screenshot).',
        },
        width: 1440,
        height: 900,
      },
    ],
    demoUrl: null,
    repoUrl: null,
    hue: 210,
  },
]

export function getProject(slug: string | undefined): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

export function getAdjacentProject(slug: string): Project | undefined {
  const i = projects.findIndex((p) => p.slug === slug)
  return i === -1 ? undefined : projects[(i + 1) % projects.length]
}
