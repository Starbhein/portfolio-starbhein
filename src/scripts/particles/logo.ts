import logo from '../../data/logo-points.json';

export type Point = [number, number];
export interface Box { x: number; y: number; w: number; h: number }

const path = new Path2D();
for (const polygon of logo.polygons) {
  polygon.forEach(([x, y], i) => {
    if (i === 0) path.moveTo(x, y / logo.aspect);
    else path.lineTo(x, y / logo.aspect);
  });
  path.closePath();
}

export function ink(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  return ctx;
}

export function drawLogo(ctx: CanvasRenderingContext2D, box: Box, outline = false) {
  const w = Math.min(box.w, box.h * logo.aspect), h = w / logo.aspect;
  ctx.save();
  ctx.translate(box.x + (box.w - w) / 2, box.y + (box.h - h) / 2);
  ctx.scale(w, w);
  if (outline) {
    ctx.lineWidth = 1.4 / w;
    ctx.stroke(path);
  } else ctx.fill(path, 'evenodd');
  ctx.restore();
}

// The hero's stipple samples occupied cells; the tide uses the reference's
// separate, finer outline and coarser fill to keep its watermark legible.
export function logoPoints(w: number, h: number, box: Box, step: number): Point[] {
  w = Math.ceil(w); h = Math.ceil(h);
  const ctx = ink(w, h);
  function sample(stride: number) {
    const { data } = ctx.getImageData(0, 0, w, h), points: Point[] = [];
    for (let y = 0; y < h; y += stride) for (let x = 0; x < w; x += stride) {
      if (data[(y * w + x) * 4 + 3] > 120) points.push([x, y]);
    }
    return points;
  }
  drawLogo(ctx, box, true);
  const edge = sample(Math.max(2, step >> 1));
  ctx.clearRect(0, 0, w, h);
  drawLogo(ctx, box);
  return edge.concat(sample(step));
}
