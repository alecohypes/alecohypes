// Design tokens shared by every generated SVG.
// Direction: "aurora" — deep navy surfaces lit by a violet → blue → cyan → emerald gradient,
// with a warm pink/amber counterpoint. Page backgrounds match GitHub's own themes so
// full-bleed elements (banner wave, footer) blend into the page.

export const THEMES = {
  dark: {
    name: 'dark',
    page: '#0D1117', // GitHub dark page background
    surface: '#0E1322',
    surface2: '#151B2E',
    border: '#232B45',
    grid: '#1A2138',
    text: '#EEF1FF',
    muted: '#9AA4C7',
    faint: '#5F6A8F',
    aurora: ['#A78BFA', '#60A5FA', '#22D3EE', '#34D399'],
    warm: ['#F472B6', '#FB923C'],
    blobs: ['#7C3AED', '#2563EB', '#06B6D4', '#DB2777'],
    blobOpacity: 0.55,
    // Contribution heights: cyan → indigo → fuchsia → pink.
    ramp: ['#22D3EE', '#6366F1', '#C026D3', '#F472B6'],
    empty: '#171D33',
    code: {
      bg: '#0B1020',
      bar: '#121831',
      keyword: '#C792EA',
      name: '#82AAFF',
      key: '#7FDBCA',
      string: '#C3E88D',
      punct: '#89DDFF',
      comment: '#5F6A8F',
      number: '#F78C6C',
    },
  },
  light: {
    name: 'light',
    page: '#FFFFFF',
    surface: '#FFFFFF',
    surface2: '#F4F6FD',
    border: '#E2E7F5',
    grid: '#EDF0FA',
    text: '#111633',
    muted: '#4E587A',
    faint: '#8A93B2',
    aurora: ['#7C3AED', '#2563EB', '#0891B2', '#059669'],
    warm: ['#DB2777', '#EA580C'],
    blobs: ['#C4B5FD', '#93C5FD', '#67E8F9', '#F9A8D4'],
    blobOpacity: 0.7,
    ramp: ['#06B6D4', '#4F46E5', '#A21CAF', '#DB2777'],
    empty: '#E9EDF7',
    code: {
      bg: '#FBFCFF',
      bar: '#F0F3FB',
      keyword: '#7C3AED',
      name: '#2563EB',
      key: '#0E7490',
      string: '#15803D',
      punct: '#0369A1',
      comment: '#8A93B2',
      number: '#C2410C',
    },
  },
};

export const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', Roboto, 'Helvetica Neue', Arial, sans-serif";
export const FONT_MONO =
  "ui-monospace, SFMono-Regular, 'SF Mono', 'Cascadia Code', 'JetBrains Mono', Menlo, Consolas, 'Liberation Mono', monospace";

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
