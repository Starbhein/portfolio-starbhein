export const languages = ['es', 'en'] as const;
export type Lang = (typeof languages)[number];
export const defaultLang: Lang = 'es';

/** Root path of each language version; the default language lives at `/`. */
export const homePath: Record<Lang, string> = { es: '/', en: '/en/' };

/** Language of an element's document, falling back to the default. */
export function langOf(root: Element = document.documentElement): Lang {
  const lang = root.closest('[lang]')?.getAttribute('lang');
  return languages.find((code) => code === lang) ?? defaultLang;
}

const es = {
  meta: {
    title: 'Starbhein — Ángel Primo',
    description: 'Ángel Primo (Starbhein): estudiante de Ingeniería en Sistemas Computacionales, especializado en backend y sistemas de alto rendimiento.',
    skip: 'Saltar al contenido',
  },
  header: {
    home: 'Starbhein, inicio',
    nav: 'Principal',
    links: { manifiesto: 'Manifiesto', proyectos: 'Proyectos', contacto: 'Contacto' },
    langSwitch: 'Idioma',
  },
  hero: { hint: 'Mueve el cursor · elige un sector →' },
  manifesto: {
    eyebrow: '01 — Bajo la superficie',
    title: 'El rendimiento',
    ghost: 'deja huellas.',
    body: 'La degradación rara vez ocurre de golpe; empieza con una cola que crece, un percentil que se separa o una consulta sin índice. Mi enfoque parte de entender qué ocurre bajo el capó para diseñar arquitecturas limpias, seguras y capaces de sostener la carga sin comprometer la lógica del negocio.',
    traces: [
      ['Latencia', 'Medir'],
      ['Concurrencia', 'Escalar'],
      ['Superficie de ataque', 'Reducir'],
      ['Dominio del negocio', 'Entender'],
    ],
  },
  rail: {
    title: 'Filtrar por sector',
    jump: (count: number) => `Ver ${count} ${count === 1 ? 'proyecto' : 'proyectos'}`,
  },
  projects: {
    eyebrow: '02 — Proyectos',
    title: 'Lo que construí',
    status: (total: number, sector: string) => ` de ${total} proyectos · ${sector}`,
    go: (count: number, sector: string) =>
      `Ver ${count === 1 ? 'el proyecto' : `los ${count} proyectos`} de ${sector.toLowerCase()}`,
    empty: 'Todavía no hay proyectos en este sector.',
    reset: 'Ver todos',
    featured: 'Caso destacado',
    periodPending: 'Período por confirmar',
    capturePending: 'Captura · próximamente',
    github: 'Ver en GitHub',
    noRepo: 'Sin repositorio público',
  },
  eventhub: {
    demo: 'Video de demo · próximamente',
    role: ['Product Owner (sprints 1–5)', ' y líder full-stack y de base de datos.'],
    bullets: [
      'Diseñé el esquema de PostgreSQL: cupos, integridad de asientos, prevención de cruces de horarios, revisión encadenada de solicitudes, check-in auditado y controles de concurrencia.',
      'Seguridad: JWT, sesiones con cookies HttpOnly, protección CSRF, límites de solicitudes para recuperar contraseñas, bcrypt y administración por roles con auditoría.',
      'Arquitectura hexagonal verificada con ArchUnit; pruebas con JUnit y PostgreSQL embebido, Vitest y pytest.',
      'CI/CD a un VPS de staging con GitHub Actions; reportes de sprint automatizados con Python y la API de GitHub.',
      'Mapa de asientos en tiempo real: apartados atómicos con scripts Lua en Valkey y actualizaciones por SSE sin recargar la página.',
    ],
    metricsTitle: 'Rendimiento alcanzado',
    metricsIntro: 'Medido en local con k6 en una sola máquina de 24 CPU (backend, PostgreSQL, Valkey y k6 juntos), más pruebas funcionales de los casos de uso.',
    measurements: [
      ['Throughput', '~600–630/s', 'Reservas confirmadas por segundo en el techo local, con 0 errores del servidor.'],
      ['Latencia de reserva', '≤ 28 ms p95', 'Hasta 200 reservas/s (p99 ≤ 57 ms); desde 400/s el p95 supera 1 s.'],
      ['Contención de asientos', '1 venta', '100.000 solicitudes por el mismo asiento: una sola venta, verificada en PostgreSQL; 0 errores 5xx.'],
      ['Check-in QR', '2 ms p95', 'A 200 escaneos/s con auditoría 1:1 en PostgreSQL, sin saturación.'],
      ['Cumplimiento funcional', '96,8 %', '1.845 de 1.906 criterios en 32 casos de uso; 0 fallas críticas.'],
    ],
    factsLabel: 'Datos del proyecto',
    facts: [
      ['300+', 'commits · mayor contribuidor'],
      ['14', 'migraciones Goose'],
      ['120+', 'suites de tests automatizadas'],
      ['18', 'integrantes del equipo'],
    ],
  },
  profile: {
    toolsEyebrow: '03 — Herramientas',
    tools: [
      ['Lenguajes', 'Java · Go · C · Python · SQL'],
      ['Backend', 'Spring Boot · Spring Security · JPA/Hibernate · REST · NestJS · Jakarta EE · microservicios · arquitectura hexagonal'],
      ['Datos', 'PostgreSQL · MySQL · Redis · Goose'],
      ['Infra', 'Docker · GitHub Actions · Linux · VPS'],
    ],
    workEyebrow: '04 — Prácticas',
    workTitle: 'Cómo trabajo',
    agents: 'Desarrollo con agentes: Claude Code · Gentle Shell · Pi Agent',
  },
  contact: {
    eyebrow: 'Fin de la inmersión / Inicio de una conversación',
    title: '¿Qué está limitando tu sistema?',
    availability: 'Disponible para proyectos',
    cv: 'Descargar CV',
    cvFile: '/CV_Angel_Primo_ES.pdf',
  },
};

type Dictionary = typeof es;

const en: Dictionary = {
  meta: {
    title: 'Starbhein — Ángel Primo',
    description: 'Ángel Primo (Starbhein): Computer Systems Engineering student focused on backend and high-performance systems.',
    skip: 'Skip to content',
  },
  header: {
    home: 'Starbhein, home',
    nav: 'Main',
    links: { manifiesto: 'Manifesto', proyectos: 'Projects', contacto: 'Contact' },
    langSwitch: 'Language',
  },
  hero: { hint: 'Move the cursor · pick a sector →' },
  manifesto: {
    eyebrow: '01 — Below the surface',
    title: 'Performance',
    ghost: 'leaves traces.',
    body: 'Degradation rarely happens all at once; it starts with a growing queue, a percentile drifting apart, or a query without an index. My approach starts by understanding what happens under the hood, to design clean, secure architectures that sustain the load without compromising the business logic.',
    traces: [
      ['Latency', 'Measure'],
      ['Concurrency', 'Scale'],
      ['Attack surface', 'Reduce'],
      ['Business domain', 'Understand'],
    ],
  },
  rail: {
    title: 'Filter by sector',
    jump: (count) => `See ${count} ${count === 1 ? 'project' : 'projects'}`,
  },
  projects: {
    eyebrow: '02 — Projects',
    title: 'What I built',
    status: (total, sector) => ` of ${total} projects · ${sector}`,
    go: (count, sector) =>
      `See ${count === 1 ? 'the' : `the ${count}`} ${sector.toLowerCase()} ${count === 1 ? 'project' : 'projects'}`,
    empty: 'No projects in this sector yet.',
    reset: 'See all',
    featured: 'Featured case',
    periodPending: 'Dates to be confirmed',
    capturePending: 'Screenshot · coming soon',
    github: 'View on GitHub',
    noRepo: 'No public repository',
  },
  eventhub: {
    demo: 'Demo video · coming soon',
    role: ['Product Owner (sprints 1–5)', ' and full-stack and database lead.'],
    bullets: [
      'Designed the PostgreSQL schema: capacity limits, seat integrity, schedule-overlap prevention, chained request review, audited check-in, and concurrency controls.',
      'Security: JWT, HttpOnly cookie sessions, CSRF protection, rate-limited password recovery, bcrypt, and audited role-based administration.',
      'Hexagonal architecture verified with ArchUnit; tests with JUnit and embedded PostgreSQL, Vitest, and pytest.',
      'CI/CD to a staging VPS with GitHub Actions; automated sprint reports with Python and the GitHub API.',
      'Real-time seat map: atomic holds through Valkey Lua scripts and SSE updates without page reloads.',
    ],
    metricsTitle: 'Performance achieved',
    metricsIntro: 'Measured locally with k6 on a single 24-CPU machine (backend, PostgreSQL, Valkey, and k6 co-located), plus functional testing of every use case.',
    measurements: [
      ['Throughput', '~600–630/s', 'Confirmed bookings per second at the local ceiling, with 0 server errors.'],
      ['Booking latency', '≤ 28 ms p95', 'Up to 200 bookings/s (p99 ≤ 57 ms); from 400/s the p95 exceeds 1 s.'],
      ['Seat contention', '1 sale', '100,000 requests for the same seat: exactly one sale, verified in PostgreSQL; 0 5xx errors.'],
      ['QR check-in', '2 ms p95', 'At 200 scans/s with 1:1 audit records in PostgreSQL, no saturation.'],
      ['Functional compliance', '96.8%', '1,845 of 1,906 criteria across 32 use cases; 0 critical failures.'],
    ],
    factsLabel: 'Project facts',
    facts: [
      ['300+', 'commits · top contributor'],
      ['14', 'Goose migrations'],
      ['120+', 'automated test suites'],
      ['18', 'team members'],
    ],
  },
  profile: {
    toolsEyebrow: '03 — Tools',
    tools: [
      ['Languages', 'Java · Go · C · Python · SQL'],
      ['Backend', 'Spring Boot · Spring Security · JPA/Hibernate · REST · NestJS · Jakarta EE · microservices · hexagonal architecture'],
      ['Data', 'PostgreSQL · MySQL · Redis · Goose'],
      ['Infra', 'Docker · GitHub Actions · Linux · VPS'],
    ],
    workEyebrow: '04 — Practices',
    workTitle: 'How I work',
    agents: 'Agentic development: Claude Code · Gentle Shell · Pi Agent',
  },
  contact: {
    eyebrow: 'End of the dive / Start of a conversation',
    title: 'What is limiting your system?',
    availability: 'Available for projects',
    cv: 'Download CV',
    cvFile: '/CV_Angel_Primo.pdf',
  },
};

export const ui: Record<Lang, Dictionary> = { es, en };
