import { drawLogo, ink, type Point } from './logo';
import type { Surface } from './scheduler';

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  tx: number; ty: number;
  dx: number; dy: number; burst: number;
  free: boolean; s: number;
}

function cellSample({ width: w, height: h, data }: ImageData, step: number, dy: number) {
  const points: Point[] = [];
  for (let cy = 0; cy < h; cy += step) for (let cx = 0; cx < w; cx += step) {
    let px = -1, py = 0, seen = 0;
    for (let y = cy; y < Math.min(cy + step, h); y++) for (let x = cx; x < Math.min(cx + step, w); x++) {
      if (data[(y*w + x)*4 + 3] > 110 && Math.random() * ++seen < 1) {
        px = x; py = y;
      }
    }
    if (px >= 0) points.push([px, py + dy]);
  }
  return points;
}

function targets(word: string, width: number, height: number, budget: number) {
  const hh = height * .62;
  const isLogo = word === 'LOGO';
  const w = isLogo ? Math.ceil(width) : Math.floor(width);
  const h = isLogo ? Math.ceil(height) : Math.floor(hh);
  if (!w || !h) return [];
  const ctx = ink(w, h);
  if (isLogo) {
    const sz = Math.min(width * .42, hh * .98);
    drawLogo(ctx, { x: width * .56 - sz/2, y: height * .02 + hh * .5 - sz * .42, w: sz, h: sz * .84 });
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const setFont = (size: number) => { ctx.font = `800 ${size}px Helvetica Neue,Arial,sans-serif`; };
    const size = h * (word.length === 1 ? 1.05 : .7);
    setFont(size);
    const measured = ctx.measureText(word).width, max = w * .62;
    if (measured > max) setFont(size * max / measured);
    ctx.fillText(word, w * .56, h * .55);
  }
  // Rasterize once, then use the finest grid whose cells can all be assigned a particle.
  const mask = ctx.getImageData(0, 0, w, h), dy = isLogo ? 0 : height * .02;
  for (let step = 5; ; step++) {
    const points = cellSample(mask, step, dy);
    if (points.length <= budget * .9 || step === 24) return points;
  }
}

export function createHero(canvas: HTMLCanvasElement, getWord: () => string) {
  let width = 0, height = 0, particles: Particle[] = [], word: string | undefined, time = 0;
  const mouse = { x: -1e4, y: -1e4 };
  const resetPointer = () => { mouse.x = mouse.y = -1e4; };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  canvas.parentElement?.addEventListener('pointermove', event => {
    if (motion.matches) return;
    const rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left; mouse.y = event.clientY - rect.top;
  });
  canvas.parentElement?.addEventListener('pointerleave', resetPointer);
  document.addEventListener('visibilitychange', () => { if (document.hidden) resetPointer(); });

  function morph(nextWord: string) {
    const points = targets(nextWord, width, height, particles.length);
    let sx = 0, sy = 0, count = 0;
    particles.forEach((p, i) => {
      const target = points[i];
      p.free = !target;
      if (target) {
        [p.tx, p.ty] = target;
        sx += p.tx; sy += p.ty; count++;
      } else {
        p.tx = Math.random() * width; p.ty = Math.random() * height;
      }
    });
    const centerX = count ? sx/count : width/2, centerY = count ? sy/count : height/2;
    for (const p of particles) if (!p.free) {
      const a = Math.atan2(p.ty - centerY, p.tx - centerX) + (Math.random() - .5) * .5;
      p.dx = Math.cos(a); p.dy = Math.sin(a); p.burst = .55 + Math.random() * 1.1;
    }
  }

  function tick(progress: number) {
    time += .01;
    const radius = Math.max(width, height) * .75 * progress * progress;
    for (const p of particles) {
      const tx = p.tx + (p.free ? 0 : p.dx * radius * p.burst);
      const ty = p.ty + (p.free ? 0 : p.dy * radius * p.burst);
      let ax = (tx - p.x) * (p.free ? .002 : .028), ay = (ty - p.y) * (p.free ? .002 : .028);
      if (p.free) {
        ax += Math.sin(time + p.y * .01) * .03;
        ay += Math.cos(time + p.x * .01) * .02;
      }
      const dx = p.x - mouse.x, dy = p.y - mouse.y, squared = dx*dx + dy*dy;
      if (squared < 12000) {
        const force = (1 - squared/12000) * 2.4 / (Math.sqrt(squared) || 1);
        ax += dx * force; ay += dy * force;
      }
      const damping = p.free ? .86 : .7;
      p.vx = (p.vx + ax) * damping; p.vy = (p.vy + ay) * damping;
      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 9) { p.vx *= 9/speed; p.vy *= 9/speed; }
      p.x += p.vx; p.y += p.vy;
    }
  }

  function draw(ctx: CanvasRenderingContext2D, fade: number) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#efeee9';
    for (const p of particles) {
      if (p.free) {
        ctx.globalAlpha = .12 + p.s * .15;
        ctx.fillRect(p.x, p.y, 1.2, 1.2);
      } else {
        ctx.globalAlpha = (.45 + p.s * .55) * fade;
        ctx.beginPath();
        ctx.arc(p.x, p.y, .7 + p.s*p.s * 1.1, 0, 6.283);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  return ({ ctx, w, h, reduced }: Surface) => {
    const budget = innerWidth < 768 || navigator.hardwareConcurrency <= 4 ? 1400 : 3400;
    const resized = width !== w || height !== h || particles.length !== budget;
    if (resized) {
      width = w; height = h;
      particles = Array.from({ length: budget }, () => ({ x: Math.random()*w, y: Math.random()*h,
        vx: 0, vy: 0, tx: 0, ty: 0, dx: 0, dy: 0, burst: 0, free: true, s: Math.random() }));
    }
    const nextWord = getWord();
    if (resized || word !== nextWord) { morph(nextWord); word = nextWord; }
    const progress = reduced ? 0 : Math.min(1, Math.max(0, scrollY/(height * .9)));
    if (reduced) for (const p of particles) { p.x = p.tx; p.y = p.ty; p.vx = p.vy = 0; }
    else tick(progress);
    draw(ctx, 1 - progress * .5);
  };
}
