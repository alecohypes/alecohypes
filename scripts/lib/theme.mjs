// Design tokens shared by every generated SVG.
// Accent: "rosemary" green — a nod to the surname Alecrim (rosemary in Portuguese).

export const THEMES = {
  dark: {
    name: 'dark',
    bg: '#0B0D0E',
    surface: '#111416',
    surface2: '#171B1D',
    border: '#252B2E',
    grid: '#1C2124',
    text: '#ECEFEE',
    muted: '#8B9497',
    faint: '#5A6366',
    accent: '#3DDC97',
    accentSoft: '#1E6E4C',
    // Contribution levels 0..4 — top face colors.
    levels: ['#1A1F21', '#164A35', '#1F7A55', '#2FB57C', '#5CF0B0'],
  },
  light: {
    name: 'light',
    bg: '#FFFFFF',
    surface: '#F7F9F8',
    surface2: '#EEF2F0',
    border: '#DCE3E0',
    grid: '#E6ECE9',
    text: '#0E1412',
    muted: '#56625D',
    faint: '#8A9590',
    accent: '#0B9A66',
    accentSoft: '#BDEBD7',
    levels: ['#E7ECEA', '#B4E8CF', '#6FD3A6', '#22AF74', '#0A7A4F'],
  },
};

export const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', Roboto, 'Helvetica Neue', Arial, sans-serif";
export const FONT_MONO =
  "ui-monospace, SFMono-Regular, 'SF Mono', 'Cascadia Code', Menlo, Consolas, 'Liberation Mono', monospace";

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

// Shift a hex color towards black (amount < 0) or white (amount > 0).
export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  const t = amount < 0 ? 0 : 255;
  const p = Math.abs(amount);
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`;
}

export function svgDoc({ width, height, title, desc, body, style = '' }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<style>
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
