export interface Surface {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  elapsed: number;
  reduced: boolean;
}

interface Entry extends Surface {
  canvas: HTMLCanvasElement;
  render: (surface: Surface) => void;
  visible: boolean;
  dirty: boolean;
  measure: boolean;
  dpr: number;
  last: number | null;
}

export function createScheduler() {
  const surfaces = new Map<Element, Entry>();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame: number | null = null;
  let resizeTimer: number | undefined;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const s = surfaces.get(entry.target)!;
      s.visible = entry.isIntersecting;
      if (!s.visible) s.last = null;
    }
    schedule();
  });
  const sizeObserver = new ResizeObserver(queueResize);

  function queueResize() {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      for (const s of surfaces.values()) s.measure = true;
      schedule();
    }, 150);
  }

  function measure(s: Entry) {
    const { width: w, height: h } = s.canvas.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    s.measure = false;
    if (w !== s.w || h !== s.h) s.dirty = true;
    s.w = w; s.h = h;
    if (!w || !h) return;
    const width = Math.round(w * dpr), height = Math.round(h * dpr);
    if (dpr !== s.dpr || s.canvas.width !== width || s.canvas.height !== height) {
      s.canvas.width = width; s.canvas.height = height;
      s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.dpr = dpr;
      s.dirty = true;
    }
  }

  function canDraw(s: Entry) {
    return s.visible && !s.canvas.closest('[hidden]') &&
      (s.measure || (s.w > 0 && s.h > 0 && (!motion.matches || s.dirty)));
  }

  function schedule() {
    if (frame !== null || document.hidden) return;
    for (const s of surfaces.values()) if (canDraw(s)) {
      frame = requestAnimationFrame(renderFrame);
      break;
    }
  }

  function renderFrame(now: number) {
    frame = null;
    if (document.hidden) return;
    for (const s of surfaces.values()) {
      if (!canDraw(s)) continue;
      const resized = s.measure;
      if (resized) measure(s);
      // A viewport crossing the budget breakpoint can change particle count
      // even when a canvas has the same CSS dimensions.
      if (!s.w || !s.h || (motion.matches && !s.dirty && !resized)) continue;
      if (s.last !== null) s.elapsed += now - s.last;
      s.last = now;
      s.reduced = motion.matches;
      s.render(s);
      s.dirty = false;
    }
    schedule();
  }

  function stopFrame() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    for (const s of surfaces.values()) s.last = null;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopFrame();
    else schedule();
  });
  motion.addEventListener('change', () => {
    stopFrame();
    for (const s of surfaces.values()) s.dirty = true;
    schedule();
  });
  addEventListener('resize', queueResize);

  return {
    register(canvas: HTMLCanvasElement, render: Entry['render']) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return () => {};
      const s: Entry = { canvas, ctx, render, visible: false, dirty: true,
        measure: true, w: 0, h: 0, dpr: 0, last: null, elapsed: 0, reduced: motion.matches };
      surfaces.set(canvas, s);
      observer.observe(canvas);
      sizeObserver.observe(canvas);
      return () => { s.dirty = true; schedule(); };
    },
  };
}
