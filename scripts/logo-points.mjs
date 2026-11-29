import { readFileSync, writeFileSync } from 'node:fs';

const svg = readFileSync(new URL('../src/assets/logo.svg', import.meta.url), 'utf8');
const path = svg.match(/<path\b[^>]*\sd="([^"]+)"/)?.[1];
if (!path) throw new Error('Logo SVG has no path');

const tokens = path.match(/[a-z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[-+]?\d+)?/gi) ?? [];
const polygons = [];
let command, x = 0, y = 0, polygon, start;
let i = 0;
function number() {
  const value = Number(tokens[i++]);
  if (!Number.isFinite(value)) throw new Error('Invalid logo path coordinates');
  return value;
}

function flatten(a, b, c, d) {
  // Bound the error against the chord using the equivalent straight cubic's controls.
  const error = Math.max(...a.map((v, k) => Math.max(
    Math.abs(b[k] - (2*v + d[k])/3), Math.abs(c[k] - (v + 2*d[k])/3),
  )));
  if (error <= .1) {
    polygon.push(d);
    return;
  }
  const midpoint = (p, q) => [(p[0]+q[0])/2, (p[1]+q[1])/2];
  const ab = midpoint(a, b), bc = midpoint(b, c), cd = midpoint(c, d);
  const left = midpoint(ab, bc), right = midpoint(bc, cd), center = midpoint(left, right);
  flatten(a, ab, left, center);
  flatten(center, right, cd, d);
}

while (i < tokens.length) {
  if (/^[a-z]$/i.test(tokens[i])) command = tokens[i++];
  const relative = command === command?.toLowerCase();
  const point = () => [number() + (relative ? x : 0), number() + (relative ? y : 0)];
  switch (command?.toUpperCase()) {
    case 'M':
      start = point();
      [x, y] = start;
      polygons.push(polygon = [start]);
      command = relative ? 'l' : 'L';
      break;
    case 'L': {
      const end = point();
      polygon.push(end);
      [x, y] = end;
      break;
    }
    case 'C': {
      const b = point(), c = point(), d = point();
      flatten([x, y], b, c, d);
      [x, y] = d;
      break;
    }
    case 'Z':
      [x, y] = start;
      command = undefined;
      break;
    default:
      throw new Error(`Unsupported logo path command: ${command}`);
  }
}

const vertices = polygons.flat();
const xs = vertices.map(([x]) => x), ys = vertices.map(([, y]) => y);
const x0 = Math.min(...xs), y0 = Math.min(...ys);
const width = Math.max(...xs) - x0, height = Math.max(...ys) - y0;
if (!(width > 0 && height > 0)) throw new Error('Empty logo bounds');
const round = value => +value.toFixed(5);
const logo = { aspect: round(width / height), polygons: polygons.map(poly =>
  poly.map(([x, y]) => [round((x - x0) / width), round((y - y0) / height)])) };
writeFileSync(new URL('../src/data/logo-points.json', import.meta.url), JSON.stringify(logo) + '\n');
