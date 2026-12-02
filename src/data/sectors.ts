import type { Lang } from '../i18n/ui';

export const projectSectorIds = ['rendimiento', 'seguridad', 'industria', 'tiempo-real', 'producto'] as const;
export type ProjectSectorId = (typeof projectSectorIds)[number];
export type SectorId = 'todos' | ProjectSectorId;

type SectorCopy = { name: string; sub: string; lede: string };
type Sector = { word: string } & Record<Lang, SectorCopy>;

export const sectors = {
  'todos': {
    word: 'LOGO',
    es: { name: 'Todos', sub: 'Todo el portfolio', lede: 'Estudiante de Ingeniería en Sistemas Computacionales (ESCOM–IPN) · Backend y sistemas de alto rendimiento' },
    en: { name: 'All', sub: 'The whole portfolio', lede: 'Computer Systems Engineering student (ESCOM–IPN) · Backend and high-performance systems' },
  },
  'rendimiento': {
    word: 'PERF',
    es: { name: 'Rendimiento', sub: 'Latencia, throughput, concurrencia', lede: 'Mido antes de optimizar: 1.000 millones de puntos en menos de 1 s con Go concurrente, control de concurrencia para que ningún asiento de EventHub se venda dos veces y un lienzo compartido que se sincroniza en vivo.' },
    en: { name: 'Performance', sub: 'Latency, throughput, concurrency', lede: 'I measure before optimizing: 1 billion points in under 1 s with concurrent Go, concurrency control so no EventHub seat is ever sold twice, and a shared canvas that syncs live.' },
  },
  'seguridad': {
    word: 'SEC',
    es: { name: 'Seguridad', sub: 'Auth, permisos, límites', lede: 'Seguridad desde el diseño: en EventHub implementé JWT, sesiones con cookies HttpOnly, protección CSRF, recuperación de contraseña con rate limiting y administración por roles auditada.' },
    en: { name: 'Security', sub: 'Auth, permissions, limits', lede: 'Security by design: in EventHub I implemented JWT, HttpOnly cookie sessions, CSRF protection, rate-limited password recovery, and audited role-based administration.' },
  },
  'industria': {
    word: 'IND',
    es: { name: 'Industria', sub: 'Software para negocios reales', lede: 'Software para operaciones reales: un CRM para el área de ventas de Litoplas, una API hospitalaria desplegada en producción y una plataforma educativa con beca BEIFI del IPN.' },
    en: { name: 'Industry', sub: 'Software for real businesses', lede: 'Software for real operations: a CRM for the Litoplas sales team, a hospital API deployed to production, and an educational platform funded by an IPN BEIFI research grant.' },
  },
  'tiempo-real': {
    word: 'LIVE',
    es: { name: 'Tiempo real', sub: 'Estado compartido en vivo', lede: 'Estado compartido en vivo: Pixel Board deja que muchas personas pinten el mismo lienzo a la vez sin pisarse.' },
    en: { name: 'Real time', sub: 'Live shared state', lede: 'Live shared state: Pixel Board lets many people paint the same canvas at once without stepping on each other.' },
  },
  'producto': {
    word: 'PROD',
    es: { name: 'Producto', sub: 'Liderazgo de producto y equipo', lede: 'Más allá del código: fui Product Owner de EventHub durante cinco sprints en un equipo de 18, con requisitos, backlog y criterios de aceptación medibles.' },
    en: { name: 'Product', sub: 'Product and team leadership', lede: 'Beyond the code: I was EventHub’s Product Owner for five sprints on an 18-person team, owning requirements, the backlog, and measurable acceptance criteria.' },
  },
} as const satisfies Record<SectorId, Sector>;

export const sectorIds = ['todos', ...projectSectorIds] as const;
