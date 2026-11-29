import type { Surface } from './scheduler';

export function createRing(mode: string | undefined) {
  function seedParts() {
    return Array.from({ length: 56 }, (_, k) => {
      const u = Math.random() || 1e-6;
      const g = Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * Math.random());
      return { a: Math.random()*7, r: .82 + Math.random()*.16, g, sp: .002 + Math.random()*.006, k };
    });
  }
  let parts: ReturnType<typeof seedParts> | undefined;
  return ({ ctx, w, h, elapsed, reduced }: Surface) => {
    const radius = w * .42, x = w/2, y = h/2, t = reduced ? 0 : elapsed/1000;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#55544f';
    ctx.lineWidth = 1;
    for (const r of [radius, radius*.8]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    }
    const band = (r: number) => Math.max(radius*.81, Math.min(radius*.99, r));
    ctx.fillStyle = 'rgba(239,238,233,.8)';
    parts ??= seedParts();
    for (const p of parts) {
      let a = p.a + t*p.sp*60, r = p.r*radius;
      if (mode === 'grid') a = Math.round(a*6)/6;
      else if (mode === 'gate' && Math.sin(a*3) <= -.2) r = radius*.78;
      else if (mode === 'bell') r = band(radius*.9 + p.g*radius*.03);
      else if (mode === 'pulse') r = band(r + Math.sin(t*3 + p.k)*radius*.12);
      else if (mode === 'flow') r = band(r + Math.sin(a*4 + t)*radius*.16);
      ctx.fillRect(x + Math.cos(a)*r, y + Math.sin(a)*r, 1.3, 1.3);
    }
  };
}
