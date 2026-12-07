// Generates the static visual assets: banner, stack icon tiles and project cards.
// Output is deterministic, so CI can verify that committed assets match the sources.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as simpleIcons from 'simple-icons';
import { THEMES, FONT_SANS, FONT_MONO, esc, svgDoc, shade, textWidth } from './lib/theme.mjs';
import { isoBlock, isoPoint } from './lib/iso.mjs';
import { icon } from './lib/icons.mjs';
import { PROFILE, STACK, PROJECTS } from './content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (rel, content) => {
  const file = join(ROOT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
};

const baseStyle = (t) => `
text { font-family: ${FONT_SANS}; }
.mono { font-family: ${FONT_MONO}; }
`;

// ---------------------------------------------------------------- banner
function banner(t) {
  const W = 1200;
  const H = 330;
  // Decorative isometric motif (not data) — echoes the 3D contribution chart.
  const N = 7;
  const s = 30;
  const ox = 930;
  const oy = 66;
  const heights = [];
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const d = Math.hypot(i - 3, j - 3);
      heights.push({ i, j, h: Math.max(0, 62 - d * 17) + ((i * 7 + j * 3) % 5) * 3 });
    }
  }
  heights.sort((p, q) => p.i + p.j - (q.i + q.j) || p.i - q.i);
  const maxH = Math.max(...heights.map((p) => p.h));
  const blocks = heights
    .map(({ i, j, h }) => {
      const { x, y } = isoPoint(i, j, s, ox, oy);
      const lvl = h <= 0.5 ? 0 : Math.min(4, 1 + Math.floor((h / maxH) * 3.999));
      const top = t.levels[lvl];
      const cls = h > 0.5 ? ` class="b b${(i + j) % 6}"` : '';
      return `<g${cls}>${isoBlock({ x, y, s, h, top, left: shade(top, -0.28), right: shade(top, -0.45) })}</g>`;
    })
    .join('\n');

  const style = `${baseStyle(t)}
.b { animation: breathe 6s ease-in-out infinite; }
${[0, 1, 2, 3, 4, 5].map((k) => `.b${k} { animation-delay: ${(-k * 0.5).toFixed(1)}s; }`).join('\n')}
@keyframes breathe { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
/* Start states live in keyframes (fill-mode: backwards), so content stays visible
   when animations are disabled or reduced. */
.rule { stroke-dasharray: 220; animation: draw 1.4s 0.3s cubic-bezier(.2,.7,.2,1) backwards; }
@keyframes draw { from { stroke-dashoffset: 220; } to { stroke-dashoffset: 0; } }
.fade { animation: fade 1s 0.1s ease-out backwards; }
.fade2 { animation: fade 1s 0.5s ease-out backwards; }
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }
.caret { animation: blink 1.1s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }`;

  const body = `<defs>
  <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
    <circle cx="1.2" cy="1.2" r="1.2" fill="${t.grid}"/>
  </pattern>
  <linearGradient id="fadeR" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="${t.surface}" stop-opacity="1"/>
    <stop offset="0.55" stop-color="${t.surface}" stop-opacity="0"/>
  </linearGradient>
  <clipPath id="card"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="22"/></clipPath>
</defs>
<g clip-path="url(#card)">
  <rect width="${W}" height="${H}" fill="${t.surface}"/>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  <rect width="${W}" height="${H}" fill="url(#fadeR)"/>
  ${blocks}
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="22" fill="none" stroke="${t.border}"/>
<g class="fade">
  <text x="72" y="96" class="mono" font-size="17" fill="${t.muted}" letter-spacing="0.5">~/${esc(PROFILE.login)}<tspan fill="${t.accent}"> $</tspan><tspan class="caret" fill="${t.accent}"> _</tspan></text>
  <text x="68" y="182" font-size="76" font-weight="700" fill="${t.text}" letter-spacing="-2.5">${esc(PROFILE.name)}</text>
</g>
<line x1="72" y1="210" x2="292" y2="210" stroke="${t.accent}" stroke-width="3" stroke-linecap="round" class="rule"/>
<g class="fade2">
  <text x="72" y="256" font-size="27" font-weight="500" fill="${t.text}">${esc(PROFILE.role)}<tspan fill="${t.faint}" font-weight="300">  |  </tspan><tspan fill="${t.muted}">${esc(PROFILE.track)}</tspan></text>
</g>`;
  return svgDoc({
    width: W,
    height: H,
    title: `${PROFILE.name} — ${PROFILE.role} | ${PROFILE.track}`,
    desc: 'Profile banner with name, role and an isometric block motif.',
    style,
    body,
  });
}

// ---------------------------------------------------------------- icon tiles
// Tiles carry their own graphite background so they read well on light and dark GitHub themes.
const SI = new Map(
  Object.values(simpleIcons)
    .filter((i) => i && typeof i === 'object' && i.slug)
    .map((i) => [i.slug, i]),
);

function luminance(hex) {
  const n = parseInt(hex, 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function tile(item) {
  const S = 48;
  const bg = '#15191B';
  const data = item.icon ? SI.get(item.icon) : null;
  // Brand colour when it has enough contrast on graphite, otherwise near-white.
  const color = data && luminance(data.hex) > 0.08 ? `#${data.hex}` : '#E8ECEB';
  const glyph = icon(item.icon, { x: 12, y: 12, size: 24, color, label: item.label });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" role="img" aria-label="${esc(item.label)}">
<title>${esc(item.label)}</title>
<style>text { font-family: ${FONT_MONO}; }</style>
<rect x="0.5" y="0.5" width="${S - 1}" height="${S - 1}" rx="11" fill="${bg}" stroke="#2A3033"/>
${glyph}
</svg>
`;
}

function tileName(label) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// ---------------------------------------------------------------- project cards
function projectCard(p, t, index) {
  const W = 1200;
  const H = 210;
  let cx = 56;
  const chipY = 156;
  const chips = p.stack
    .map((label) => {
      const w = textWidth(label, 17, { mono: true }) + 28;
      const g = `<g transform="translate(${cx} ${chipY})"><rect width="${w}" height="34" rx="17" fill="${t.surface2}" stroke="${t.border}"/><text x="${w / 2}" y="22.5" text-anchor="middle" class="mono" font-size="17" fill="${t.muted}">${esc(label)}</text></g>`;
      cx += w + 10;
      return g;
    })
    .join('');
  const num = String(index + 1).padStart(2, '0');
  const facts = p.facts
    .map(
      (f, k) =>
        `<text x="${W - 56}" y="${68 + k * 30}" text-anchor="end" class="mono" font-size="17" fill="${k === 0 ? t.accent : t.muted}">${esc(f)}</text>`,
    )
    .join('');
  const body = `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="20" fill="${t.surface}" stroke="${t.border}"/>
<rect x="0.5" y="40" width="4" height="${H - 80}" rx="2" fill="${t.accent}"/>
<text x="56" y="62" class="mono" font-size="16" fill="${t.faint}" letter-spacing="1">${num} · ${esc(p.kind.toUpperCase())}</text>
<text x="54" y="110" font-size="40" font-weight="700" fill="${t.text}" letter-spacing="-1">${esc(p.name)}</text>
${facts}
${chips}`;
  return svgDoc({
    width: W,
    height: H,
    title: p.name,
    desc: `${p.kind}. ${p.tagline} Stack: ${p.stack.join(', ')}.`,
    style: baseStyle(t),
    body,
  });
}

// ---------------------------------------------------------------- run
rmSync(join(ROOT, 'assets/icons'), { recursive: true, force: true });
rmSync(join(ROOT, 'assets/projects'), { recursive: true, force: true });

for (const t of Object.values(THEMES)) {
  out(`assets/banners/banner-${t.name}.svg`, banner(t));
  PROJECTS.forEach((p, i) => out(`assets/projects/${p.slug}-${t.name}.svg`, projectCard(p, t, i)));
}
for (const group of STACK) {
  for (const item of group.items) out(`assets/icons/${tileName(item.label)}.svg`, tile(item));
}
console.log('static assets generated');
