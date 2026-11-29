import { sectorIds, sectors } from '../../data/sectors';
import { createHero } from './hero';
import { createRing } from './rings';
import { createScheduler } from './scheduler';
import { createTide } from './tide';

export function startParticles() {
  const scheduler = createScheduler();
  const hero = document.querySelector<HTMLCanvasElement>('#field');
  if (hero) {
    // The filter works before the idle import resolves; pick up its current selection.
    const selected = document.querySelector<HTMLButtonElement>('.rail button[aria-pressed="true"]')?.dataset.sector;
    let word: string = sectors[sectorIds.find(id => id === selected) ?? 'todos'].word;
    const invalidate = scheduler.register(hero, createHero(hero, () => word));
    document.addEventListener('sector-change', event => {
      const next = (event as CustomEvent<{ word: string }>).detail.word;
      if (word !== next) { word = next; invalidate(); }
    });
  }
  for (const ring of document.querySelectorAll<HTMLCanvasElement>('canvas[data-ring]')) {
    scheduler.register(ring, createRing(ring.dataset.ring));
  }
  const tide = document.querySelector<HTMLCanvasElement>('#tide');
  if (tide) scheduler.register(tide, createTide());
}
