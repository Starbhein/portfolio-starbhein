import { sectorIds, sectors, type SectorId } from '../data/sectors';
import { langOf, ui } from '../i18n/ui';

function setupFilter() {
  const projects = Array.from(document.querySelectorAll<HTMLElement>('#list article[data-sectors]'));
  const visibleCount = document.querySelector('#visible-count');
  const statusLabel = document.querySelector('#status-label');
  const jumpLabel = document.querySelector('#jump-label');
  const lede = document.querySelector('#hero-lede');
  const go = document.querySelector<HTMLAnchorElement>('#hero-go');
  const goLabel = document.querySelector('#hero-go-label');
  const empty = document.querySelector<HTMLElement>('#empty-projects');
  const reset = document.querySelector<HTMLButtonElement>('#reset-sector');

  if (!visibleCount || !statusLabel || !jumpLabel || !lede || !go || !goLabel || !empty || !reset) return;

  const buttons = new Map(sectorIds.flatMap((id) => {
    const button = document.querySelector<HTMLButtonElement>(`.rail button[data-sector="${id}"]`);
    return button ? [[id, button] as const] : [];
  }));
  const lang = langOf();
  const t = ui[lang];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pendingSwap: number | undefined;

  function swapLede(element: Element, text: string) {
    window.clearTimeout(pendingSwap);
    if (reducedMotion.matches || element.textContent === text) {
      element.textContent = text;
      element.classList.remove('swap');
      return;
    }

    element.classList.add('swap');
    pendingSwap = window.setTimeout(() => {
      element.textContent = text;
      element.classList.remove('swap');
    }, 180);
  }

  function select(id: SectorId) {
    const { word } = sectors[id];
    const { name, lede: text } = sectors[id][lang];
    let count = 0;
    for (const project of projects) {
      const visible = id === 'todos' || project.dataset.sectors?.split(' ').includes(id);
      project.hidden = !visible;
      if (visible) count++;
    }
    for (const [key, button] of buttons) button.setAttribute('aria-pressed', String(key === id));

    empty!.hidden = count > 0;
    visibleCount!.textContent = String(count);
    statusLabel!.textContent = t.projects.status(projects.length, name);
    jumpLabel!.textContent = t.rail.jump(count);
    goLabel!.textContent = t.projects.go(count, name);
    go!.hidden = id === 'todos';
    swapLede(lede!, text);

    document.dispatchEvent(new CustomEvent('sector-change', { detail: { id, word } }));
  }

  for (const [id, button] of buttons) {
    button.addEventListener('click', () => select(id));
    button.disabled = false;
  }
  reset.addEventListener('click', () => {
    select('todos');
    buttons.get('todos')?.focus();
  });
}

setupFilter();
