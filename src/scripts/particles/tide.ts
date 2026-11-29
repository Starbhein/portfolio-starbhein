import { logoPoints, type Point } from './logo';
import type { Surface } from './scheduler';

export function createTide() {
  let width = 0, height = 0, points: Point[] = [];
  return ({ ctx, w, h, elapsed, reduced }: Surface) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(239,238,233,.22)';
    const t = reduced ? 0 : elapsed/1400;
    for (let row = 0; row < 14; row++) for (let x = 0; x < w; x += 9) {
      const y = 60 + row*16 + Math.sin(x*.006 + t + row*.4)*18*(1-row/16);
      ctx.fillRect(x, y, 1.3, 1.3);
    }
    if (width !== w || height !== h) {
      width = w; height = h;
      const size = Math.min(h*.9, w*.45);
      points = logoPoints(w, h, { x: w-size*1.02, y: h-size*.78, w: size, h: size }, 7);
    }
    for (const [x, y] of points) ctx.fillRect(x, y + Math.sin(x*.006 + t)*6, 1.5, 1.5);
  };
}
