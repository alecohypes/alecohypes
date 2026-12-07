// Isometric helpers. A cell (i, j) maps to screen space with 30° axes.
const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;

export function isoPoint(i, j, s, ox, oy) {
  return { x: ox + (i - j) * s * COS30, y: oy + (i + j) * s * SIN30 };
}

const r = (n) => Math.round(n * 10) / 10;
const pts = (list) => list.map(([x, y]) => `${r(x)},${r(y)}`).join(' ');

// Draws a block whose base "north" vertex sits at (x, y).
// `gap` shrinks the footprint so neighbouring blocks read as separate cubes.
export function isoBlock({ x, y, s, h, top, left, right, gap = 0.12, stroke }) {
  const k = s * (1 - gap);
  const a = k * COS30;
  const b = k * SIN30;
  // Re-centre the shrunken footprint inside the cell.
  const cx = x;
  const cy = y + (s - k) * SIN30;
  const N = [cx, cy];
  const E = [cx + a, cy + b];
  const S = [cx, cy + 2 * b];
  const W = [cx - a, cy + b];
  const up = ([px, py]) => [px, py - h];
  const st = stroke ? ` stroke="${stroke}" stroke-width="0.6" stroke-linejoin="round"` : '';
  let out = '';
  if (h > 0.01) {
    out += `<polygon points="${pts([W, S, up(S), up(W)])}" fill="${left}"${st}/>`;
    out += `<polygon points="${pts([S, E, up(E), up(S)])}" fill="${right}"${st}/>`;
  }
  out += `<polygon points="${pts([up(N), up(E), up(S), up(W)])}" fill="${top}"${st}/>`;
  return out;
}

export const ISO = { COS30, SIN30 };
