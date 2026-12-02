import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from './ui';

type Entry = CollectionEntry<'projects'>['data'];
export type Project = Omit<Entry, 'en'>;

/** Projects in display order, with the English overrides applied for `en`. */
export async function getProjects(lang: Lang): Promise<Project[]> {
  return (await getCollection('projects'))
    .sort((a, b) => a.data.order - b.data.order)
    .map(({ data: { en, ...base } }) => (lang === 'en' ? { ...base, ...en } : base));
}
