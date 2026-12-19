/**
 * Textos en español (idioma inicial).
 * Este archivo define la forma del diccionario: en.ts debe cumplir el mismo tipo,
 * así la build falla si falta una traducción.
 * El contenido de los proyectos vive en src/data/projects.ts (campos { es, en }).
 */
const es = {
  meta: {
    title: 'Luis Felipe Peña — Software Developer & Digital Solutions Creator',
    description:
      'Portafolio de Luis Felipe Peña Liberato: desarrollo de aplicaciones web, sistemas administrativos, automatización y soluciones digitales.',
    projectTitle: '{name} — Proyecto de Luis Felipe Peña',
    notFoundTitle: 'Página no encontrada — Luis Felipe Peña',
  },
  a11y: {
    skipToContent: 'Saltar al contenido',
    mainNav: 'Navegación principal',
    languageSwitcher: 'Cambiar idioma',
    openMenu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
    home: 'Luis Felipe Peña, ir al inicio',
    opensInNewTab: '(se abre en una pestaña nueva)',
  },
  status: {
    completed: 'Terminado',
    'in-progress': 'En desarrollo',
    paused: 'En pausa',
    pending: 'Estado por confirmar',
  },
  social: {
    email: 'Correo',
    whatsapp: 'WhatsApp',
    github: 'GitHub',
    linkedin: 'LinkedIn',
  },
  nav: {
    about: 'Sobre mí',
    skills: 'Stack',
    projects: 'Proyectos',
    services: 'Servicios',
    workflow: 'Proceso',
    contact: 'Contacto',
  },
  hero: {
    role: 'Software Developer & Digital Solutions Creator',
    tagline: 'Construyo soluciones digitales que transforman ideas en experiencias y sistemas reales.',
    ctaProjects: 'Ver proyectos',
    ctaContact: 'Contactar',
    scroll: 'Bajar a Sobre mí',
    roles: ['Desarrollador de software', 'Soluciones digitales', 'Automatización'],
    headline: ['Software para', 'los procesos reales', 'de un negocio.'],
    status: 'Ahora construyendo',
    terminalLabel: 'Algunas funcionalidades de mis proyectos',
    terminalFile: 'funcionalidades',
  },
  about: {
    title: 'Convierto procesos de un negocio en software que se usa todos los días.',
    lead: 'Soy Luis Felipe, desarrollador de software en formación en el SENA, en Ibagué. Me interesan los problemas concretos: un inventario que vive en una hoja de cálculo, pedidos que se pierden en el chat, documentos que nadie encuentra.',
    profileTitle: 'Perfil',
    profile:
      'Trabajo con HTML, CSS, JavaScript, PHP y MySQL, y los he aplicado en proyectos académicos y personales: páginas funcionales y responsivas, paneles administrativos y tiendas en línea. Aprendo rápido, disfruto trabajar en equipo y me gusta resolver problemas.',
    approachTitle: 'Cómo trabajo',
    approach:
      'Antes de escribir código entiendo cómo funciona el proceso real. Después construyo por partes, compruebo cada una y documento lo que hice para que otra persona pueda continuarlo.',
    goalsTitle: 'Objetivos',
    goals:
      'Aportar mis conocimientos al crecimiento de una empresa, participar en proyectos de transformación digital y seguir aprendiendo de forma constante.',
    interestsTitle: 'Me interesa',
    interests: [
      'Aplicaciones web',
      'Sistemas administrativos',
      'Automatización de procesos',
      'Inteligencia artificial aplicada',
      'Experiencias 3D en la web',
    ],
    educationTitle: 'Formación',
    education: [
      {
        title: 'Tecnólogo en Análisis y Desarrollo de Software',
        place: 'SENA · Ibagué, Tolima',
        period: '2026 — en curso',
      },
      {
        title: 'Técnico en Programación de Software',
        place: 'SENA · Ibagué, Tolima',
        period: '2025',
      },
    ],
    languagesTitle: 'Idiomas',
    languages: ['Español — nativo', 'Inglés — básico (A2)'],
    photoPending: 'Foto profesional pendiente',
    photoAlt: 'Retrato de Luis Felipe Peña',
  },
  skills: {
    title: 'Tecnologías con las que trabajo',
    intro: 'Lista en evolución. Sin porcentajes: el nivel se ve mejor en los proyectos.',
    categories: {
      frontend: 'Frontend',
      backend: 'Backend',
      database: 'Bases de datos',
      tools: 'Herramientas',
      design: 'Diseño',
      extra: 'También exploro',
    },
    names: {
      Prototipado: 'Prototipado',
      'Inteligencia artificial': 'Inteligencia artificial',
      Automatización: 'Automatización',
    },
  },
  projects: {
    title: 'Proyectos seleccionados',
    intro: 'Sistemas construidos para negocios reales: gestión técnica, comercio y automatización.',
    view: 'Ver proyecto',
    backToProjects: 'Volver a proyectos',
    category: 'Categoría',
    status: 'Estado',
    stack: 'Tecnologías',
    links: 'Enlaces',
    demo: 'Ver demostración',
    repo: 'Ver repositorio',
    noLinks: 'Sin enlace público por ahora.',
    problem: 'Problemática',
    objective: 'Objetivo',
    solution: 'Solución',
    features: 'Funcionalidades desarrolladas',
    gallery: 'Capturas',
    next: 'Siguiente proyecto',
    carouselLabel: 'Proyectos',
    dragHint: 'Arrastra o usa las flechas',
    carouselPrev: 'Proyecto anterior',
    carouselNext: 'Proyecto siguiente',
    index: 'Todos los proyectos',
  },
  services: {
    title: 'Lo que puedo construir para tu negocio',
    intro: 'Desde una página web hasta un sistema completo con roles, inventario y reportes.',
    items: {
      webApps: {
        title: 'Aplicaciones web',
        description: 'Sitios y aplicaciones que funcionan en computador y celular, rápidos y fáciles de usar.',
        benefit: 'Tus clientes te encuentran y te escriben desde cualquier dispositivo.',
      },
      adminSystems: {
        title: 'Sistemas administrativos',
        description: 'Paneles con usuarios, roles y permisos para manejar la operación diaria en un solo lugar.',
        benefit: 'Cada persona ve y hace solo lo que le corresponde.',
      },
      inventory: {
        title: 'Sistemas de inventario',
        description: 'Productos, existencias, movimientos y alertas de stock mínimo.',
        benefit: 'Sabes qué tienes, qué sale y qué debes pedir.',
      },
      invoicing: {
        title: 'Facturación',
        description: 'Pedidos, facturas numeradas y registro de pagos, con impresión en PDF.',
        benefit: 'Menos errores al cobrar y un historial claro de ventas.',
      },
      automation: {
        title: 'Automatización empresarial',
        description: 'Tareas repetitivas que el sistema hace solo: recordatorios, correos, programación de mantenimientos.',
        benefit: 'Tu equipo dedica el tiempo a lo que sí necesita a una persona.',
      },
      ai: {
        title: 'Integración de inteligencia artificial',
        description: 'Funciones de IA conectadas a tus datos y procesos donde aportan de verdad.',
        benefit: 'Respuestas y clasificaciones más rápidas sin cambiar tu forma de trabajar.',
      },
      customSoftware: {
        title: 'Software a la medida',
        description: 'Cuando ninguna herramienta existente se ajusta a tu proceso, se construye una que sí.',
        benefit: 'El software se adapta al negocio, no al revés.',
      },
      digitalSolutions: {
        title: 'Soluciones digitales para negocios',
        description: 'Tienda en línea, reservas, pedidos por WhatsApp o pagos en línea, según lo que tu negocio necesite.',
        benefit: 'Vendes y atiendes también fuera del horario del local.',
      },
    },
  },
  workflow: {
    title: 'Cómo llevamos una idea a un sistema real',
    intro: 'Seis etapas, cada una con algo concreto que revisar antes de pasar a la siguiente.',
    steps: [
      {
        title: 'Descubrimiento y análisis',
        description: 'Conversamos sobre tu negocio y cómo funciona hoy el proceso que quieres mejorar.',
      },
      {
        title: 'Identificación de necesidades',
        description: 'Definimos qué debe hacer el sistema, quién lo usará y qué queda para más adelante.',
      },
      {
        title: 'Diseño de la solución',
        description: 'Propongo la estructura, las pantallas y las tecnologías, y las ajustamos juntos.',
      },
      {
        title: 'Desarrollo',
        description: 'Construyo por partes y te muestro avances que puedes probar.',
      },
      {
        title: 'Pruebas y validación',
        description: 'Verificamos cada función con casos reales antes de usarla con clientes.',
      },
      {
        title: 'Implementación y mantenimiento',
        description: 'Publicamos el sistema, te explico cómo usarlo y lo mantengo funcionando.',
      },
    ],
  },
  contact: {
    title: '¿Tienes un proceso que quieras mejorar?',
    intro: 'Cuéntame qué necesitas. Te respondo con preguntas concretas o una propuesta.',
    channels: 'Otros canales',
    form: {
      name: 'Nombre',
      email: 'Correo electrónico',
      company: 'Empresa',
      optional: 'opcional',
      projectType: 'Tipo de proyecto',
      projectTypePlaceholder: 'Elige una opción',
      message: 'Mensaje',
      messagePlaceholder: '¿Qué te gustaría construir o mejorar?',
      submit: 'Enviar mensaje',
      sending: 'Enviando…',
      honeypot: 'No llenes este campo',
      types: {
        webApp: 'Aplicación o sitio web',
        adminSystem: 'Sistema administrativo',
        inventory: 'Inventario',
        invoicing: 'Facturación',
        automation: 'Automatización',
        ai: 'Inteligencia artificial',
        other: 'Otro',
      },
      errors: {
        nameRequired: 'Escribe tu nombre.',
        emailRequired: 'Escribe tu correo electrónico.',
        emailInvalid: 'Revisa el correo: debe tener la forma nombre@dominio.com.',
        projectTypeRequired: 'Elige el tipo de proyecto.',
        messageRequired: 'Escribe tu mensaje.',
        messageShort: 'El mensaje debe tener al menos 20 caracteres.',
        tooLong: 'Este campo es demasiado largo.',
        summary: 'Revisa los campos marcados.',
      },
      success: {
        title: 'Mensaje enviado',
        body: 'Gracias, {name}. Te responderé al correo que escribiste.',
        again: 'Enviar otro mensaje',
      },
      failure: {
        unavailable: 'El formulario todavía no está conectado a un servicio de envío, así que el mensaje no se envió.',
        network: 'No se pudo enviar por un problema de conexión. Revisa tu internet e inténtalo de nuevo.',
        server: 'El servicio de envío respondió con un error. Inténtalo de nuevo en unos minutos.',
        tooFast: 'El formulario se envió demasiado rápido. Espera unos segundos e inténtalo de nuevo.',
        rateLimited: 'Se enviaron varios mensajes desde tu conexión en poco tiempo. Inténtalo de nuevo en una hora.',
      },
    },
  },
  notFound: {
    title: 'Página no encontrada',
    body: 'La página que buscas no existe o fue movida.',
    back: 'Volver al inicio',
  },
  footer: {
    rights: 'Todos los derechos reservados.',
    summary:
      'Desarrollador de software. Aplicaciones web, sistemas administrativos y automatización para negocios.',
    navigation: 'Navegación',
    social: 'Contacto y redes',
    language: 'Idioma',
    backToTop: 'Volver arriba',
  },
}

export type Dictionary = typeof es
export default es
