// Design tokens shared by every generated SVG.
// Direction: "Synthwave" — dusk-purple panels with sunset LED signage (yellow, orange, pink, purple).
// LED effects are reserved for titles, indicators and metrics; descriptive text stays
// plain and readable. Every element is a self-contained panel, so the same palette works
// on GitHub's dark and light pages (only `page`, the colour around panels, differs).

const LED = {
  red: '#FF2E97',
  redDeep: '#B620E0',
  orange: '#FF7A3D',
  amber: '#FF8A3D',
  amberHi: '#FFD166',
  core: '#FFF1E0',
  depth: '#3A0A3A',
  off: '#22142F',
};

const PANEL = {
  surface: '#0F0A1E',
  surface2: '#160F2A',
  border: '#2E1F4A',
  grid: '#1E1535',
  text: '#F3EAFB',
  muted: '#B3A3C9',
  faint: '#73668C',
  led: LED,
  // Contribution heights: dusk purple -> magenta -> pink -> orange -> sun yellow.
  ramp: ['#3B1A6B', '#B620E0', '#FF2E97', '#FF8A3D', '#FFD166'],
  empty: '#1A1230',
  code: {
    bg: '#0F0A1E',
    bar: '#140D26',
    keyword: '#FF2E97',
    name: '#FFD166',
    key: '#FF8A3D',
    string: '#F9D8F0',
    punct: '#8F7FAE',
    comment: '#73668C',
    number: '#FFD166',
  },
};

export const THEMES = {
  dark: { name: 'dark', page: '#0D1117', ...PANEL },
  light: { name: 'light', page: '#FFFFFF', ...PANEL },
};

export const FONT_SANS =
  "'Rajdhani', 'Oxanium', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', Roboto, 'Helvetica Neue', Arial, sans-serif";
export const FONT_MONO =
  "'JetBrains Mono', ui-monospace, SFMono-Regular, 'SF Mono', 'Cascadia Code', Menlo, Consolas, 'Liberation Mono', monospace";

export function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Rough text width estimate for layout (system sans, average glyph ~0.56em).
export function textWidth(text, size, { mono = false, weight = 400 } = {}) {
  const factor = mono ? 0.61 : weight >= 600 ? 0.58 : 0.54;
  return String(text).length * size * factor;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex([r, g, b]) {
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`;
}

// Shift a hex color towards black (amount < 0) or white (amount > 0).
export function shade(hex, amount) {
  const t = amount < 0 ? 0 : 255;
  const p = Math.abs(amount);
  return rgbToHex(hexToRgb(hex).map((c) => Math.round((t - c) * p + c)));
}

// Interpolate along a list of colors, t in [0, 1].
export function mix(colors, t) {
  const x = Math.min(1, Math.max(0, t)) * (colors.length - 1);
  const i = Math.min(colors.length - 2, Math.floor(x));
  const f = x - i;
  const a = hexToRgb(colors[i]);
  const b = hexToRgb(colors[i + 1]);
  return rgbToHex(a.map((c, k) => Math.round(c + (b[k] - c) * f)));
}

export function luminance(hex) {
  const c = hexToRgb(hex).map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

// <linearGradient> with evenly spaced stops; `animate` slides it sideways forever.
export function gradient(id, colors, { x1 = 0, y1 = 0, x2 = 1, y2 = 0, animate = 0 } = {}) {
  const list = animate ? [...colors, ...colors.slice().reverse().slice(1)] : colors;
  const stops = list
    .map((c, i) => `<stop offset="${(i / (list.length - 1)).toFixed(3)}" stop-color="${c}"/>`)
    .join('');
  const anim = animate
    ? `<animateTransform attributeName="gradientTransform" type="translate" values="0 0; -1 0; 0 0" dur="${animate}s" repeatCount="indefinite"/>`
    : '';
  const spread = animate ? ' spreadMethod="reflect"' : '';
  const w = animate ? 2 : 1;
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2 * w}" y2="${y2}"${spread}>${stops}${anim}</linearGradient>`;
}

export function svgDoc({ width, height, title, desc, body, style = '' }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<style>
text { font-family: ${FONT_SANS}; }
.mono { font-family: ${FONT_MONO}; }
${style}
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
${body}
</svg>
`;
}

export function fmt(n) {
  return Number(n).toLocaleString('en-US');
}
