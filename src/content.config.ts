import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { projectSectorIds } from './data/sectors';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    order: z.number().int().positive(),
    featured: z.boolean(),
    period: z.string().nullable(),
    sectors: z.array(z.enum(projectSectorIds)).min(1),
    stack: z.string(),
    repo: z.string().nullable(),
    privateNote: z.string().nullable(),
    metric: z.string().nullable(),
    capture: z.boolean(),
    mode: z.enum(['flow', 'bell', 'gate', 'grid']),
    description: z.string(),
    // English overrides; fields left out reuse the Spanish value.
    en: z.object({
      title: z.string().optional(),
      period: z.string().nullable().optional(),
      stack: z.string().optional(),
      privateNote: z.string().nullable().optional(),
      metric: z.string().nullable().optional(),
      description: z.string(),
    }),
  }),
});

export const collections = { projects };
