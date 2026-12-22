/**
 * Fuente única de datos de los proyectos.
 * La usan index.html (tarjetas) y portfolio-details.html (caso completo).
 *
 * kind:  plataforma | movil | web | cloud   (define el filtro de la cuadrícula)
 * group: "actual" (trabajo vigente, va arriba) | "archivo" (el resto)
 * order: orden en que se muestran (los números de JavaScript se reordenan solos).
 * Los campos client, role, period, access, flow, video, projectUrl y repository son
 * opcionales: si no existen, simplemente no se muestran.
 */
const portfolioData = {
  // ---------------------------------------------------------------
  // Trabajo actual y plataformas internas
  // flow: por dónde pasa una petición en ese sistema [nombre, tecnología]
  // highlights: lo que resuelve, en frases cortas (panel de la portada de proyectos)
  // ---------------------------------------------------------------

  19: {
    group: "actual",
    kind: "plataforma",
    title: "Gestión del desempeño",
    category: "Plataforma de gestión humana",
    client: "Invest in Bogotá",
    period: "2026",
    role: "Desarrollo full stack",
    access: "Uso interno · sin acceso público",
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Microsoft Entra ID", "Docker"],
    summary: "Plataforma de gestión humana donde cada persona define sus objetivos, su líder los aprueba y el avance queda con evidencias.",
    description: "Aplicación web a la medida que reemplaza una solución anterior en Power Apps y SharePoint. Reúne los objetivos individuales, los de cada gerencia y los corporativos, y acompaña el ciclo completo: propuesta, aprobación, seguimientos y resultados.",
    challenge: "Pasar un proceso sensible, con varios roles y reglas de cálculo, de una herramienta de bajo código a una aplicación propia, sin perder la información histórica y controlando quién puede ver y aprobar qué.",
    solution: "Una aplicación en Next.js y TypeScript con acceso por la cuenta corporativa de Microsoft, base de datos PostgreSQL y scripts de migración para traer los datos desde SharePoint. Talento Humano configura las fechas de seguimiento desde la propia plataforma.",
    highlights: [
      "Flujo de aprobación: la persona propone, su líder aprueba, ajusta o devuelve.",
      "Seguimientos con evidencias y fechas que configura Talento Humano.",
      "Migración de los datos que estaban en SharePoint."
    ],
    flow: [["Navegador", "Next.js y React"], ["Identidad", "Microsoft Entra ID"], ["Servidor", "Server Actions y Zod"], ["Datos", "PostgreSQL y Prisma"]],
    features: [
      "Objetivos individuales, de gerencia y corporativos",
      "Aprobación, ajuste o devolución de objetivos por parte del líder",
      "Seguimientos con ventanas de fechas y evidencias",
      "Vistas separadas para la persona, su equipo, su gerencia y administración",
      "Tablero de resultados y documentos en PDF",
      "Inicio de sesión con la cuenta corporativa"
    ],
    related: [22, 18]
  },

  22: {
    group: "actual",
    kind: "plataforma",
    title: "Ventanilla Digital",
    category: "Plataforma de solicitudes",
    client: "Invest in Bogotá",
    period: "2026",
    role: "Desarrollo full stack",
    access: "Uso interno · sin acceso público",
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Microsoft Entra ID", "Recharts"],
    summary: "Sistema de solicitudes internas: cada caso tiene responsable, plazo calculado y avisos automáticos por correo.",
    description: "Punto único para registrar y atender solicitudes internas. Cada usuario ve sus casos en un tablero propio y la dirección consulta un panel con el comportamiento general del servicio.",
    challenge: "Que ninguna solicitud se pierda entre correos: cada caso necesita un responsable, un plazo claro y un aviso antes de que se venza.",
    solution: "Una aplicación en Next.js que calcula el plazo de atención de cada caso, envía notificaciones y recordatorios por correo y separa los permisos con la identidad corporativa de Microsoft.",
    highlights: [
      "Plazo de atención calculado automáticamente para cada caso.",
      "Recordatorios y notificaciones por correo.",
      "Panel de análisis para la dirección."
    ],
    flow: [["Navegador", "Next.js y React"], ["Identidad", "Microsoft Entra ID"], ["Servidor", "Reglas y plazos"], ["Datos", "PostgreSQL y Prisma"], ["Correo", "Avisos y recordatorios"]],
    features: [
      "Registro y seguimiento de solicitudes",
      "Cálculo automático de plazos de atención",
      "Recordatorios y notificaciones por correo",
      "Tablero para cada usuario",
      "Panel de análisis para la dirección",
      "Pruebas automatizadas"
    ],
    related: [19, 18]
  },

  // REVISAR: no encontré código de este proyecto; el texto solo dice lo que declara el CV.
  18: {
    group: "actual",
    kind: "plataforma",
    title: "Compras y contratación",
    category: "Plataforma interna",
    client: "Invest in Bogotá",
    period: "2026",
    role: "Desarrollo full stack",
    access: "Uso interno · sin acceso público",
    technologies: ["JavaScript", "Node.js", "Integraciones"],
    summary: "Herramienta interna para organizar y dar seguimiento a los procesos de compras y contratación de la entidad.",
    description: "Plataforma digital de uso interno en Invest in Bogotá para apoyar los procesos de compras y contratación de la entidad. Se desarrolla como parte del trabajo full stack del contrato, desde la interfaz hasta la lógica de servidor.",
    challenge: "Compras y contratación atraviesan varias áreas, documentos y aprobaciones. El reto es darles un único lugar donde cada solicitud tenga un estado claro y cada persona sepa qué sigue.",
    solution: "Desarrollo completo de la herramienta: interfaz web, lógica de negocio en el servidor con Node.js e integración con otros sistemas y herramientas internas de la entidad.",
    highlights: [
      "Un solo lugar para seguir cada solicitud.",
      "Lógica de negocio en el servidor con Node.js.",
      "Conexión con las herramientas internas de la entidad."
    ],
    flow: [["Navegador", "Interfaz web"], ["Servidor", "Node.js"], ["Integraciones", "Herramientas internas"]],
    features: [
      "Interfaz web para el seguimiento de solicitudes",
      "Backend y lógica de negocio en Node.js",
      "Integración con herramientas internas de la entidad",
      "Acceso restringido al personal de la entidad"
    ],
    related: [19, 22]
  },

  21: {
    group: "actual",
    kind: "movil",
    title: "4Ventas",
    category: "App móvil de gestión comercial",
    client: "Global Snopek (Argentina)",
    period: "Octubre 2025 – presente",
    role: "Desarrollo móvil con React Native · remoto",
    access: "Uso comercial del cliente · sin acceso público",
    technologies: ["React Native", "Expo", "Offline-first", "Integración ERP", "Impresión térmica"],
    summary: "App para vender en la calle sin depender de internet: ventas, cobros, clientes y almacén, sincronizados con el ERP.",
    description: "Aplicación móvil de gestión comercial para equipos de venta en campo. Reúne ventas, cobros, clientes, artículos, almacén, gastos, documentos y agenda, con un resumen de cada jornada.",
    challenge: "El equipo comercial trabaja donde la conexión falla. Tiene que registrar ventas, cobrar y entregar un comprobante aunque no haya internet, y nada de eso se puede perder ni duplicar.",
    solution: "Todo se guarda primero en el teléfono. Una cola persistente ordena las operaciones por prioridad, las envía al ERP cuando vuelve la conexión y reintenta las que fallan. El comprobante se imprime desde el celular.",
    highlights: [
      "Las operaciones se guardan en el teléfono y esperan en una cola.",
      "La cola envía por prioridad y reintenta hasta tres veces.",
      "Comprobante en impresora térmica desde el celular."
    ],
    flow: [["App móvil", "React Native y Expo"], ["Guardado local", "Funciona sin internet"], ["Cola de envíos", "Prioridad y reintentos"], ["ERP", "Verial"]],
    features: [
      "Ventas, cobros, clientes, artículos y almacén",
      "Gastos, documentos, agenda y resumen de la jornada",
      "Funcionamiento sin conexión con datos locales",
      "Cola persistente con prioridad y hasta tres reintentos",
      "Sincronización periódica con el ERP",
      "Impresión térmica de comprobantes"
    ],
    related: [20]
  },

  20: {
    group: "actual",
    kind: "movil",
    title: "OPOX",
    category: "App móvil de estudio con IA",
    client: "Global Snopek (Argentina)",
    period: "2026",
    role: "Desarrollo full stack y móvil, en equipo · remoto",
    access: "En desarrollo · sin acceso público",
    technologies: ["React Native", "Expo", "Node.js", "TypeScript", "Supabase", "GitHub Actions"],
    summary: "App para preparar oposiciones (exámenes de empleo público) con un tutor de inteligencia artificial.",
    description: "Aplicación móvil y backend para quienes preparan oposiciones. Combina planificación del estudio, generación de tests, banco de exámenes, aula virtual y un tutor de inteligencia artificial.",
    challenge: "Coordinar una app móvil, un backend y un motor de inteligencia artificial que evolucionan a la vez, con respuestas que tardan y con inicio de sesión seguro en iOS y Android.",
    solution: "Un monorepo donde la app y el servidor comparten tipos y utilidades. El backend separa presentación, casos de uso, dominio e infraestructura, y los tests generados llegan por partes para que la persona no espere la respuesta completa.",
    highlights: [
      "Tutor y generador de tests con inteligencia artificial.",
      "Ingreso con código, biometría o cuenta social.",
      "Backend por capas, con tipos compartidos con la app."
    ],
    flow: [["App móvil", "React Native y Expo"], ["API", "Express y Zod"], ["Casos de uso", "Dominio aislado"], ["Datos", "Supabase"], ["Motor de IA", "Tutor y tests"]],
    features: [
      "Registro, códigos de verificación, biometría e ingreso con cuentas sociales",
      "Generador de tests y laboratorio de errores",
      "Banco de exámenes oficiales",
      "Resúmenes y aula virtual con tutor de IA",
      "Conexión con los datos de salud del teléfono",
      "Monorepo con paquetes compartidos entre app y servidor"
    ],
    related: [21]
  },

  // ---------------------------------------------------------------
  // Otros proyectos
  // ---------------------------------------------------------------
  23: {
    group: "archivo",
    kind: "movil",
    title: "EcoTrack",
    category: "App móvil",
    period: "2025",
    role: "Desarrollo en equipo",
    technologies: ["React Native", "Expo", "TypeScript", "Cypress"],
    summary: "App para que las empresas registren actividades y metas ambientales de sus áreas y empleados.",
    description: "Aplicación en Expo para registrar actividades ambientales por empresa, área y empleado, con metas, lecciones, clasificación y tablero corporativo.",
    challenge: "Son muchos formularios y pantallas relacionadas entre sí. Un cambio en una podía romper otra sin que nadie lo notara.",
    solution: "Navegación por archivos con Expo Router y una batería de pruebas de extremo a extremo en Cypress que recorre el tablero, los formularios, la navegación y el diseño responsivo.",
    flow: [["App", "Expo Router"], ["Formularios", "TypeScript"], ["Pruebas", "Cypress"]],
    features: [
      "Tablero corporativo y progreso personal",
      "Gestión de empresas, áreas, empleados y metas",
      "Lecciones y clasificación",
      "Pruebas de extremo a extremo con Cypress"
    ],
    repository: "https://github.com/Cristian1443/EcoTrack",
    related: [24]
  },

  24: {
    group: "archivo",
    kind: "plataforma",
    title: "ServiApp",
    category: "Arquitectura de servicios",
    period: "2025",
    role: "Desarrollo full stack",
    technologies: ["Python", "FastAPI", "React", "API Gateway"],
    summary: "Plataforma de servicios a domicilio dividida en módulos, con una puerta de entrada común y varios clientes.",
    description: "Sistema para conectar clientes con profesionales. Cada responsabilidad vive en su propio módulo: clientes, profesionales, solicitudes, evidencias, inventarios, comentarios y PQRS.",
    challenge: "Atender desde la web, el escritorio y la consola sin repetir la lógica de negocio en cada cliente.",
    solution: "Módulos independientes en Python detrás de un API gateway con FastAPI, al que se conectan los distintos clientes.",
    flow: [["Clientes", "Web, escritorio y consola"], ["Gateway", "FastAPI"], ["Módulos", "Python"]],
    features: [
      "API gateway con FastAPI",
      "Módulos separados por responsabilidad",
      "Clientes web, de escritorio y de consola",
      "Gestión de PQRS, evidencias e inventarios"
    ],
    related: [23]
  },

  3: {
    group: "archivo",
    kind: "web",
    title: "VitroCampos",
    category: "Sitio corporativo",
    client: "VitroCampos",
    technologies: ["HTML5", "CSS3", "JavaScript", "Bootstrap", "Responsive Design"],
    summary: "Sitio corporativo responsivo con catálogo y formularios de contacto para una empresa de vidrio y materiales de construcción.",
    description: "Sitio web corporativo para VitroCampos, empresa especializada en vidrios y materiales de construcción. El proyecto incluye diseño responsivo, catálogo de productos y formularios de contacto.",
    challenge: "Crear una plataforma web moderna que refleje la profesionalidad de la empresa y facilite la comunicación con clientes potenciales.",
    solution: "Desarrollo de un sitio web completamente responsivo con diseño moderno, optimizado para SEO y con funcionalidades de contacto integradas.",
    features: [
      "Diseño responsivo para todos los dispositivos",
      "Catálogo de productos con filtros",
      "Formularios de contacto",
      "Optimización SEO",
      "Integración con redes sociales"
    ],
    video: "assets/video/vitrocampo.mp4"
  },

  8: {
    group: "archivo",
    kind: "web",
    title: "Campus Virtual",
    category: "Plataforma educativa",
    client: "Institución educativa",
    technologies: ["React", "Node.js", "MongoDB", "Express", "JWT"],
    summary: "Plataforma de aprendizaje con cursos, tareas, chat en tiempo real y panel de administración.",
    description: "Plataforma virtual de aprendizaje que permite a estudiantes y profesores interactuar en un entorno digital. Incluye gestión de cursos, tareas y comunicación en tiempo real.",
    challenge: "Desarrollar una plataforma educativa intuitiva que facilite el aprendizaje a distancia y la gestión académica.",
    solution: "Creación de una aplicación web moderna con funcionalidades de gestión de usuarios, cursos, tareas y comunicación integrada.",
    features: [
      "Sistema de autenticación y autorización",
      "Gestión de cursos y materias",
      "Sistema de tareas y evaluaciones",
      "Chat en tiempo real",
      "Panel de administración"
    ],
    video: "assets/video/Campus.mp4"
  },

  9: {
    group: "archivo",
    kind: "web",
    title: "Fusoft, fábrica de software",
    category: "Sitio corporativo",
    client: "Fusoft · Uniempresarial",
    technologies: ["React", "Astro", "Node.js", "Bootstrap", "SCSS"],
    summary: "Sitio de la fábrica de software de Uniempresarial: servicios, proyectos y equipo.",
    description: "Sitio web corporativo para Fusoft, la fábrica de software de Uniempresarial. Plataforma que muestra los servicios, proyectos y equipo de desarrollo.",
    challenge: "Crear una plataforma que represente la innovación y profesionalismo de la fábrica de software, destacando los proyectos y servicios ofrecidos.",
    solution: "Desarrollo de un sitio web moderno con arquitectura escalable, diseño atractivo y funcionalidades interactivas que reflejen la calidad del trabajo realizado.",
    features: [
      "Diseño moderno y profesional",
      "Portafolio de proyectos",
      "Información del equipo",
      "Formularios de contacto",
      "Integración con redes sociales"
    ],
    video: "assets/video/fusoft.mp4"
  },

  10: {
    group: "archivo",
    kind: "web",
    title: "Softrium",
    category: "Sitio corporativo",
    client: "Softrium",
    technologies: ["React", "Node.js", "MongoDB", "Express", "Bootstrap"],
    summary: "Sitio corporativo con servicios, portafolio y contacto para una empresa de desarrollo de software.",
    description: "Sitio web corporativo para Softrium, empresa de desarrollo de software. Plataforma que presenta los servicios, proyectos y experiencia de la empresa.",
    challenge: "Desarrollar una plataforma web que comunique efectivamente la experiencia y capacidades de Softrium en el desarrollo de software.",
    solution: "Creación de un sitio web profesional con diseño moderno, portafolio de proyectos y funcionalidades de contacto integradas.",
    features: [
      "Diseño corporativo profesional",
      "Portafolio de proyectos",
      "Información de servicios",
      "Formularios de contacto",
      "Optimización para SEO"
    ],
    video: "assets/video/softrium.mp4"
  },

  11: {
    group: "archivo",
    kind: "web",
    title: "CE-ACE Ingeniería",
    category: "E-commerce",
    client: "CE-ACE Ingeniería",
    technologies: ["React", "Node.js", "MongoDB", "Express", "Stripe", "Bootstrap"],
    summary: "Tienda online con catálogo, carrito, pagos e inventario para productos y servicios de ingeniería.",
    description: "Tienda online completa para CE-ACE Ingeniería, permitiendo la venta de productos y servicios de ingeniería de forma digital.",
    challenge: "Desarrollar una plataforma de e-commerce segura y funcional que permita la venta de productos técnicos y servicios de ingeniería.",
    solution: "Creación de una tienda online completa con sistema de pagos, gestión de inventario, carrito de compras y panel de administración.",
    features: [
      "Catálogo de productos",
      "Sistema de carrito de compras",
      "Integración de pagos",
      "Panel de administración",
      "Gestión de inventario"
    ],
    video: "assets/video/ce-ace-ingenieria.mp4"
  },

  12: {
    group: "archivo",
    kind: "movil",
    title: "Foodboleros",
    category: "App móvil",
    client: "Restaurante Foodboleros",
    technologies: ["React Native", "Node.js", "MongoDB", "Express", "Firebase"],
    summary: "App móvil para pedidos, menú digital y reservas de un restaurante.",
    description: "Aplicación móvil para el restaurante Foodboleros que permite a los clientes realizar pedidos, ver el menú y hacer reservas desde sus dispositivos móviles.",
    challenge: "Crear una aplicación móvil intuitiva que mejore la experiencia de los clientes y optimice el proceso de pedidos del restaurante.",
    solution: "Desarrollo de una aplicación móvil completa con funcionalidades de pedidos, menú digital, reservas y notificaciones push.",
    features: [
      "Menú digital interactivo",
      "Sistema de pedidos",
      "Reservas de mesa",
      "Notificaciones push",
      "Historial de pedidos"
    ],
    video: "assets/video/foodboleros.mp4"
  },

  13: {
    group: "archivo",
    kind: "movil",
    title: "Servicio de grúas",
    category: "App móvil",
    client: "Empresa de servicios de grúas",
    technologies: ["React Native", "Node.js", "MongoDB", "Express", "Geolocalización"],
    summary: "App móvil que conecta usuarios con conductores de grúa cercanos en tiempo real.",
    description: "Aplicación móvil para servicios de grúas que conecta a usuarios con conductores de grúas cercanos, permitiendo solicitar servicios de emergencia de forma rápida y eficiente.",
    challenge: "Desarrollar una aplicación que facilite la conexión entre usuarios que necesitan servicios de grúa y conductores disponibles en tiempo real.",
    solution: "Creación de una aplicación con geolocalización, sistema de matching en tiempo real, chat integrado y sistema de pagos.",
    features: [
      "Geolocalización en tiempo real",
      "Sistema de matching",
      "Chat integrado",
      "Sistema de pagos",
      "Historial de servicios"
    ],
    video: "assets/video/gruas.mp4"
  },

  14: {
    group: "archivo",
    kind: "cloud",
    title: "IA para búsqueda de eventos",
    category: "Inteligencia artificial",
    client: "Plataforma de eventos",
    technologies: ["Python", "TensorFlow", "React", "Node.js", "MongoDB", "APIs"],
    summary: "Recomendador de eventos con machine learning según preferencias y comportamiento.",
    description: "Aplicación de inteligencia artificial que utiliza machine learning para recomendar eventos personalizados a los usuarios basándose en sus preferencias y comportamiento.",
    challenge: "Desarrollar un sistema de recomendación inteligente que mejore la experiencia del usuario al descubrir eventos relevantes.",
    solution: "Implementación de algoritmos de machine learning para análisis de preferencias y desarrollo de un sistema de recomendación personalizado.",
    features: [
      "Sistema de recomendación IA",
      "Análisis de preferencias",
      "Búsqueda inteligente",
      "Filtros avanzados",
      "Notificaciones personalizadas"
    ],
    video: "assets/video/Ia-eventos.mp4"
  },

  15: {
    group: "archivo",
    kind: "web",
    title: "Juguetería online",
    category: "E-commerce",
    client: "Juguetería local",
    technologies: ["React", "Node.js", "MongoDB", "Express", "PayPal", "Bootstrap"],
    summary: "Tienda online con catálogo por edades, filtros avanzados y carrito de compras.",
    description: "Tienda online completa para una juguetería, permitiendo la venta de juguetes y productos infantiles de forma digital con categorización por edades.",
    challenge: "Crear una plataforma de e-commerce atractiva para niños y padres, con categorización inteligente y sistema de recomendaciones por edad.",
    solution: "Desarrollo de una tienda online con diseño amigable, categorización por edades, sistema de filtros y carrito de compras intuitivo.",
    features: [
      "Catálogo por categorías de edad",
      "Sistema de filtros avanzados",
      "Carrito de compras",
      "Sistema de pagos seguro",
      "Panel de administración"
    ],
    video: "assets/video/jugueteria.mp4"
  },

  16: {
    group: "archivo",
    kind: "movil",
    title: "Relacionamiento CCB · Uniempresarial",
    category: "App enterprise",
    client: "Cámara de Comercio de Bogotá y Uniempresarial",
    technologies: ["React Native", "Node.js", "MongoDB", "Express", "Firebase", "API Integration"],
    summary: "App de relacionamiento entre la universidad y la Cámara de Comercio: convenios, emprendimiento y bolsa de empleo.",
    description: "Aplicación estratégica que facilita el relacionamiento institucional entre Uniempresarial y la Cámara de Comercio de Bogotá, conectando estudiantes con oportunidades de emprendimiento, pasantías y vinculación empresarial.",
    challenge: "Crear una plataforma digital que fortalezca la alianza estratégica entre la universidad y la CCB, facilitando programas de emprendimiento, bolsa de empleo y conexión empresa-academia.",
    solution: "Desarrollo de una aplicación enterprise con módulos especializados para gestión de convenios, seguimiento de estudiantes, programas de emprendimiento y networking empresarial, incluyendo dashboards analíticos para ambas instituciones.",
    features: [
      "Gestión de convenios institucionales",
      "Portal de oportunidades empresariales",
      "Seguimiento de estudiantes en programas CCB",
      "Módulo de emprendimiento e innovación",
      "Sistema de networking empresa-academia",
      "Dashboard analítico institucional",
      "Notificaciones de eventos y oportunidades",
      "Portal de bolsa de empleo especializada"
    ],
    video: "assets/video/ccb.mp4"
  },

  17: {
    group: "archivo",
    kind: "cloud",
    title: "Virtualización Uniempresarial",
    category: "Infraestructura cloud",
    client: "Uniempresarial · Área de virtualización",
    technologies: ["AWS", "Docker", "Kubernetes", "React", "Node.js", "MongoDB", "Redis", "CI/CD"],
    summary: "Infraestructura cloud en AWS para las plataformas educativas de la universidad.",
    description: "Liderazgo e implementación de la infraestructura de virtualización completa para Uniempresarial, gestionando plataformas educativas digitales de la universidad con alta disponibilidad y escalabilidad.",
    challenge: "Diseñar e implementar una arquitectura cloud escalable que soporte el crecimiento de la universidad, garantizando disponibilidad 24/7, seguridad de datos académicos y optimización de costos operativos.",
    solution: "Implementación de arquitectura microservicios en AWS con contenedorización Docker, orquestación Kubernetes, CI/CD automatizado y monitoreo en tiempo real. Menores costos operativos y mejor disponibilidad.",
    features: [
      "Arquitectura cloud escalable en AWS",
      "Contenedorización con Docker y Kubernetes",
      "Sistema de autenticación SSO universitario",
      "Plataformas LMS integradas",
      "Backup automático y disaster recovery",
      "Monitoreo en tiempo real con alertas",
      "CI/CD automatizado para despliegues",
      "Dashboard administrativo de recursos",
      "Optimización de costos cloud",
      "Seguridad multi-capa y cifrado de datos"
    ],
    video: "assets/video/Campus.mp4"
  }
};

/** Orden de aparición: primero el trabajo actual, después el archivo. */
const portfolioOrder = [19, 22, 18, 21, 20, 16, 17, 23, 24, 11, 13, 8, 14, 12, 9, 15, 10, 3];

/** Filtros del archivo de proyectos. */
const portfolioFilters = [
  { key: "*", label: "Todos" },
  { key: "web", label: "Web y e-commerce" },
  { key: "movil", label: "Apps móviles" },
  { key: "plataforma", label: "Plataformas" },
  { key: "cloud", label: "Cloud e IA" }
];

function getProjectData(projectId) {
  return portfolioData[projectId] || null;
}

// Imagen fija de cada video: assets/video/Nombre.mp4 -> assets/img/posters/nombre.webp
function videoPoster(video) {
  return "assets/img/posters/" + video.split("/").pop().replace(".mp4", ".webp").toLowerCase();
}
