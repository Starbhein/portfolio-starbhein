export const projectSectorIds = ['rendimiento', 'seguridad', 'industria', 'tiempo-real', 'producto'] as const;
export type ProjectSectorId = (typeof projectSectorIds)[number];
type SectorId = 'todos' | ProjectSectorId;

export const sectors = {
  'todos': { name: 'Todos', sub: 'Todo el portfolio', word: 'LOGO', lede: 'Estudiante de Ingeniería en Sistemas Computacionales (ESCOM–IPN) · Backend y sistemas de alto rendimiento' },
  'rendimiento': { name: 'Rendimiento', sub: 'Latencia, throughput, concurrencia', word: 'PERF', lede: 'Mido antes de optimizar: 1.000 millones de puntos en menos de 1 s con Go concurrente, control de concurrencia para que ningún asiento de EventHub se venda dos veces y un lienzo compartido que se sincroniza en vivo.' },
  'seguridad': { name: 'Seguridad', sub: 'Auth, permisos, límites', word: 'SEC', lede: 'Seguridad desde el diseño: en EventHub implementé JWT, sesiones con cookies HttpOnly, protección CSRF, recuperación de contraseña con rate limiting y administración por roles auditada.' },
  'industria': { name: 'Industria', sub: 'Software para negocios reales', word: 'IND', lede: 'Software para operaciones reales: un CRM para el área de ventas de Litoplas, una API hospitalaria desplegada en producción y una plataforma educativa con beca BEIFI del IPN.' },
  'tiempo-real': { name: 'Tiempo real', sub: 'Estado compartido en vivo', word: 'LIVE', lede: 'Estado compartido en vivo: Pixel Board deja que muchas personas pinten el mismo lienzo a la vez sin pisarse.' },
  'producto': { name: 'Producto', sub: 'Liderazgo de producto y equipo', word: 'PROD', lede: 'Más allá del código: fui Product Owner de EventHub durante cinco sprints en un equipo de 18, con requisitos, backlog y criterios de aceptación medibles.' },
} as const satisfies Record<SectorId, { name: string; sub: string; word: string; lede: string }>;

export const sectorIds = ['todos', ...projectSectorIds] as const;
