// LED typography drawn as vectors, so it renders identically inside README <img> SVGs
// (GitHub blocks external fonts there).
//  - ledText: an angular, wide, slightly slanted display face built from straight strokes,
//    lit like an industrial LED sign (dark extrusion, soft halo, gradient body, slit texture,
//    bright core).
//  - sevenSeg: seven-segment numerals with unlit segments visible, for metrics.
// Glyphs live on a grid where caps are 6 units tall; x grows right, y grows down.

const r2 = (n) => Math.round(n * 100) / 100;

// Each glyph: width in units and a list of polylines ([x, y] points).
const O = [[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]];
const P_BOWL = [[0, 6], [0, 0], [3, 0], [4, 1], [4, 2.4], [3, 3.4], [0, 3.4]];
const GLYPHS = {
  A: { w: 4, p: [[[0, 6], [0, 1.2], [1.2, 0], [2.8, 0], [4, 1.2], [4, 6]], [[0, 3.6], [4, 3.6]]] },
  B: { w: 4, p: [[[0, 3], [3, 3], [3.8, 2.2], [3.8, 0.8], [3, 0], [0, 0], [0, 6], [3.1, 6], [4, 5.1], [4, 3.9], [3.1, 3]]] },
  C: { w: 4, p: [[[4, 0], [1, 0], [0, 1], [0, 5], [1, 6], [4, 6]]] },
  D: { w: 4, p: [[[0, 0], [0, 6], [2.8, 6], [4, 4.8], [4, 1.2], [2.8, 0], [0, 0]]] },
  E: { w: 3.8, p: [[[3.8, 0], [0, 0], [0, 6], [3.8, 6]], [[0, 3], [2.8, 3]]] },
  F: { w: 3.8, p: [[[3.8, 0], [0, 0], [0, 6]], [[0, 3], [2.8, 3]]] },
  G: { w: 4, p: [[[4, 0], [1, 0], [0, 1], [0, 5], [1, 6], [4, 6], [4, 3.2], [2.2, 3.2]]] },
  H: { w: 4, p: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]] },
  I: { w: 0, p: [[[0, 0], [0, 6]]] },
  J: { w: 4, p: [[[4, 0], [4, 5], [3, 6], [1, 6], [0, 5], [0, 4]]] },
  K: { w: 4, p: [[[0, 0], [0, 6]], [[0, 3], [1.6, 3], [4, 0]], [[1.6, 3], [4, 6]]] },
  L: { w: 3.8, p: [[[0, 0], [0, 6], [3.8, 6]]] },
  M: { w: 5, p: [[[0, 6], [0, 0], [2.5, 3], [5, 0], [5, 6]]] },
  N: { w: 4, p: [[[0, 6], [0, 0], [4, 6], [4, 0]]] },
  O: { w: 4, p: [O] },
  P: { w: 4, p: [P_BOWL] },
  Q: { w: 4, p: [O, [[2.6, 4.6], [4.2, 6.2]]] },
  R: { w: 4, p: [P_BOWL, [[2.2, 3.4], [4, 6]]] },
  S: { w: 4, p: [[[4, 0], [1, 0], [0, 1], [0, 2], [1, 3], [3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]] },
  T: { w: 4, p: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]] },
  U: { w: 4, p: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]] },
  V: { w: 4, p: [[[0, 0], [0, 3.6], [2, 6], [4, 3.6], [4, 0]]] },
  W: { w: 5, p: [[[0, 0], [0, 6], [2.5, 3.4], [5, 6], [5, 0]]] },
  X: { w: 4, p: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]] },
  Y: { w: 4, p: [[[0, 0], [0, 1.8], [2, 3.4], [4, 1.8], [4, 0]], [[2, 3.4], [2, 6]]] },
  Z: { w: 4, p: [[[0, 0], [4, 0], [0, 6], [4, 6]]] },
  0: { w: 4, p: [O, [[3.2, 1.4], [0.8, 4.6]]] },
  1: { w: 2.4, p: [[[0, 1.2], [1.4, 0], [1.4, 6]]] },
  2: { w: 4, p: [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2.4], [0, 6], [4, 6]]] },
  3: { w: 4, p: [[[0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1.4, 3]], [[3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]] },
  4: { w: 4, p: [[[3, 6], [3, 0], [0, 4], [4, 4]]] },
  5: { w: 4, p: [[[4, 0], [0, 0], [0, 3], [3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]] },
  6: { w: 4, p: [[[4, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]]] },
  7: { w: 4, p: [[[0, 0], [4, 0], [4, 1], [1.6, 6]]] },
  8: { w: 4, p: [[[1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1, 3], [0, 4], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3]]] },
  9: { w: 4, p: [[[0, 6], [3, 6], [4, 5], [4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [4, 3]]] },
  '-': { w: 2.4, p: [[[0, 3], [2.4, 3]]] },
  '·': { w: 0.4, p: [[[0, 2.8], [0.4, 2.8]]] },
  '.': { w: 0.4, p: [[[0, 5.8], [0.4, 5.8]]] },
  '/': { w: 3, p: [[[0, 6], [3, 0]]] },
  '|': { w: 0, p: [[[0, -0.6], [0, 6.6]]] },
  ':': { w: 0.4, p: [[[0, 1.8], [0.4, 1.8]], [[0, 5.8], [0.4, 5.8]]] },
  '!': { w: 0, p: [[[0, 0], [0, 4]], [[0, 5.6], [0, 6]]] },
  ' ': { w: 1.6, p: [] },
};

// Diacritics are drawn above (or below) the base letter, centred on it.
const MARKS = {
  acute: (w) => [[[w / 2 - 0.5, -0.9], [w / 2 + 0.7, -2]]],
  tilde: (w) => [[[w / 2 - 1.6, -1], [w / 2 - 0.6, -1.9], [w / 2 + 0.6, -1], [w / 2 + 1.6, -1.9]]],
  circ: (w) => [[[w / 2 - 1.2, -0.9], [w / 2, -2], [w / 2 + 1.2, -0.9]]],
  cedil: (w) => [[[w / 2, 6], [w / 2, 7.2], [w / 2 - 0.9, 7.9]]],
};
const ACCENTED = {
  Á: ['A', 'acute'], À: ['A', 'acute'], Â: ['A', 'circ'], Ã: ['A', 'tilde'],
  É: ['E', 'acute'], Ê: ['E', 'circ'], Í: ['I', 'acute'], Ó: ['O', 'acute'], Ô: ['O', 'circ'],
  Õ: ['O', 'tilde'], Ú: ['U', 'acute'], Ç: ['C', 'cedil'],
};

function glyph(ch) {
  if (GLYPHS[ch]) return GLYPHS[ch];
  if (ACCENTED[ch]) {
    const [base, mark] = ACCENTED[ch];
    const g = GLYPHS[base];
    return { w: g.w, p: [...g.p, ...MARKS[mark](g.w)] };
  }
  throw new Error(`LED font has no glyph for "${ch}"`);
}

const TRACK = 1.7; // space between glyphs, in units

export function ledWidth(text, size, wide = 1) {
  const u = (size / 6) * wide;
  const chars = [...text.toUpperCase()];
  const units = chars.reduce((sum, ch) => sum + glyph(ch).w, 0) + TRACK * (chars.length - 1);
  return units * u + size * 0.12; // stroke overhang
}

function ledPath(text, size, wide = 1) {
  const u = size / 6;
  const ux = u * wide;
  let x = 0;
  const parts = [];
  for (const ch of text.toUpperCase()) {
    const g = glyph(ch);
    for (const line of g.p) {
      parts.push(`M${line.map(([px, py]) => `${r2(x + px * ux)},${r2(py * u)}`).join('L')}`);
    }
    x += (g.w + TRACK) * ux;
  }
  return parts.join('');
}

// Shared paint servers for every LED element in one SVG document.
export function ledDefs(t) {
  const L = t.led;
  return `<linearGradient id="ledR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD166"/><stop offset="0.38" stop-color="#FF8A3D"/><stop offset="0.7" stop-color="#FF2E97"/><stop offset="1" stop-color="#B620E0"/></linearGradient>
  <linearGradient id="ledA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9AD5"/><stop offset="1" stop-color="#FF2E97"/></linearGradient>
  <linearGradient id="segOn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD166"/><stop offset="1" stop-color="#FF7A3D"/></linearGradient>
  <linearGradient id="segRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8AC8"/><stop offset="1" stop-color="#FF2E97"/></linearGradient>
  <pattern id="ledScan" width="6" height="3.2" patternUnits="userSpaceOnUse"><rect y="2.3" width="6" height="0.9" fill="#000000" fill-opacity="0.38"/></pattern>
  <filter id="halo" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="haloS" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="2.6"/></filter>`;
}

// CSS shared by LED elements: a one-off "power on" flicker and a slow, faint hum.
export const LED_CSS = `
.on { animation: energize 1.4s linear backwards; }
@keyframes energize { 0% { opacity: 0.08; } 9% { opacity: 0.85; } 13% { opacity: 0.2; } 22% { opacity: 1; } 27% { opacity: 0.55; } 36%, 100% { opacity: 1; } }
.hum { animation: hum 4.6s ease-in-out infinite; }
@keyframes hum { 0%, 100% { opacity: 0.42; } 50% { opacity: 0.62; } }`;

// Draws `text` with its cap top-left at (x, y). tone: 'red' (name) or 'amber' (titles).
export function ledText(text, { x, y, size, t, tone = 'amber', skew = -9, weight = 0.72, wide = 1, depth = true, delay = 0 }) {
  const L = t.led;
  const d = ledPath(text, size, wide);
  const u = size / 6;
  const sw = r2(weight * u);
  const fill = tone === 'red' ? 'url(#ledR)' : 'url(#ledA)';
  const glow = tone === 'red' ? L.red : L.orange;
  const haloF = size >= 40 ? 'halo' : 'haloS';
  const common = 'fill="none" stroke-linejoin="miter" stroke-linecap="square"';
  const ext = r2(Math.max(1.2, u * 0.32));
  return `<g transform="translate(${r2(x)} ${r2(y)}) skewX(${skew})">
  ${depth ? `<path d="${d}" ${common} stroke="${L.depth}" stroke-width="${sw}" transform="translate(${ext} ${ext})"/>` : ''}
  <g class="on" style="animation-delay:${delay}s">
    <path class="hum" d="${d}" ${common} stroke="${glow}" stroke-width="${r2(sw * 1.7)}" filter="url(#${haloF})"/>
    <path d="${d}" ${common} stroke="${fill}" stroke-width="${sw}"/>
    <path d="${d}" ${common} stroke="url(#ledScan)" stroke-width="${sw}"/>
    <path d="${d}" ${common} stroke="${L.core}" stroke-width="${r2(sw * 0.26)}" stroke-opacity="0.7"/>
  </g>
</g>`;
}

// ---------------------------------------------------------------- seven segments
const SEGS = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };

// Hexagonal segment between p and q with pointed ends.
function seg([x1, y1], [x2, y2], th) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const [dx, dy] = [(x2 - x1) / len, (y2 - y1) / len];
  const [nx, ny] = [-dy, dx];
  const h = th / 2;
  const pts = [
    [x1, y1],
    [x1 + dx * h + nx * h, y1 + dy * h + ny * h],
    [x2 - dx * h + nx * h, y2 - dy * h + ny * h],
    [x2, y2],
    [x2 - dx * h - nx * h, y2 - dy * h - ny * h],
    [x1 + dx * h - nx * h, y1 + dy * h - ny * h],
  ];
  return `M${pts.map(([a, b]) => `${r2(a)},${r2(b)}`).join('L')}Z`;
}

function digitSegments(h) {
  const w = h * 0.54;
  const th = h * 0.13;
  const g = th * 0.32;
  const L = th / 2;
  const R = w - th / 2;
  const T = th / 2;
  const M = h / 2;
  const B = h - th / 2;
  return {
    w,
    th,
    a: [[L + g, T], [R - g, T]],
    b: [[R, T + g], [R, M - g]],
    c: [[R, M + g], [R, B - g]],
    d: [[L + g, B], [R - g, B]],
    e: [[L, M + g], [L, B - g]],
    f: [[L, T + g], [L, M - g]],
    g: [[L + g, M], [R - g, M]],
  };
}

export function sevenSegWidth(text, h) {
  const w = h * 0.54;
  let x = 0;
  for (const ch of String(text)) x += ch === ',' || ch === '.' ? h * 0.16 : w + h * 0.2;
  return x - h * 0.2;
}

// Seven-segment readout with its top-left at (x, y); unlit segments stay faintly visible.
export function sevenSeg(text, { x, y, h, t, tone = 'amber', skew = -7, delay = 0 }) {
  const S = digitSegments(h);
  let cx = 0;
  let off = '';
  let on = '';
  for (const ch of String(text)) {
    if (ch === ',' || ch === '.') {
      const s = S.th * 1.05;
      on += `M${r2(cx - h * 0.1)},${r2(h - s)}h${r2(s)}v${r2(s)}h${r2(-s)}Z`;
      cx += h * 0.16;
      continue;
    }
    const lit = SEGS[ch];
    if (lit === undefined) throw new Error(`seven-segment display has no glyph for "${ch}"`);
    for (const k of 'abcdefg') {
      const [p, q] = S[k];
      const path = seg([cx + p[0], p[1]], [cx + q[0], q[1]], S.th);
      if (lit.includes(k)) on += path;
      else off += path;
    }
    cx += S.w + h * 0.2;
  }
  const L = t.led;
  const fill = tone === 'red' ? 'url(#segRed)' : 'url(#segOn)';
  return `<g transform="translate(${r2(x)} ${r2(y)}) skewX(${skew})">
  <path d="${off}" fill="${L.off}"/>
  <g class="on" style="animation-delay:${delay}s">
    <path class="hum" d="${on}" fill="${tone === 'red' ? L.red : L.orange}" filter="url(#haloS)"/>
    <path d="${on}" fill="${fill}"/>
  </g>
</g>`;
}
