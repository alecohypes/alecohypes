// Generates the static visual assets: banner, section headers, about card, stack tiles,
// project cards and footer — each in dark and light variants.
// Output is deterministic, so CI can verify that committed assets match the sources.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as simpleIcons from 'simple-icons';
import { THEMES, FONT_MONO, esc, svgDoc, shade, mix, luminance, gradient, textWidth } from './lib/theme.mjs';
import { isoBlock, isoPoint } from './lib/iso.mjs';
import { icon } from './lib/icons.mjs';
import { PROFILE, STACK, PROJECTS, TECH_COLORS, ABOUT_CODE, SECTIONS } from './content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (rel, content) => {
  const file = join(ROOT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
};
const r1 = (n) => Math.round(n * 10) / 10;

// Periodic sine wave path spanning [0, width*2] so a -width translation loops seamlessly.
function wavePath({ width, base, amp, period, phase = 0, toY }) {
  const pts = [];
  for (let x = 0; x <= width * 2; x += 10) {
    pts.push(`${x},${r1(base + amp * Math.sin((2 * Math.PI * x) / period + phase))}`);
  }
  return `M0,${toY} L${pts.join(' L')} L${width * 2},${toY} Z`;
}

// ---------------------------------------------------------------- typing effect
// Builds a typewriter that cycles through phrases using SMIL (works inside <img> SVGs).
function typewriter({ phrases, x, y, size, color, caretColor, id }) {
  const cw = size * 0.6;
  const TYPE = 0.065;
  const ERASE = 0.03;
  const HOLD = 1.8;
  const PAUSE = 0.35;
  const frames = phrases.map(() => []);
  let t = 0;
  phrases.forEach((p, k) => {
    for (let c = 0; c <= p.length; c++) frames[k].push([t + c * TYPE, c]);
    t += p.length * TYPE + HOLD;
    for (let c = p.length - 1; c >= 0; c--) frames[k].push([t + (p.length - 1 - c) * ERASE, c]);
    t += p.length * ERASE + PAUSE;
  });
  const T = t;
  const anim = (list, map) => {
    const all = [[0, 0], ...list, [T, 0]];
    const dedup = [];
    for (const f of all) {
      if (dedup.length && Math.abs(dedup.at(-1)[0] - f[0]) < 1e-6) dedup[dedup.length - 1] = f;
      else dedup.push(f);
    }
    return {
      keyTimes: dedup.map(([tt]) => (tt / T).toFixed(5)).join(';'),
      values: dedup.map(([, v]) => map(v)).join(';'),
    };
  };
  const clips = [];
  const texts = [];
  phrases.forEach((p, k) => {
    const a = anim(frames[k], (c) => r1(c * cw));
    clips.push(`<clipPath id="${id}${k}"><rect x="${x}" y="${y - size}" width="0" height="${size * 1.5}">
  <animate attributeName="width" dur="${T.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${a.keyTimes}" values="${a.values}"/>
</rect></clipPath>`);
    texts.push(`<text x="${x}" y="${y}" class="mono" font-size="${size}" fill="${color}" clip-path="url(#${id}${k})">${esc(p)}</text>`);
  });
  const caretFrames = frames.flat().sort((a, b) => a[0] - b[0]);
  const c = anim(caretFrames, (n) => r1(x + n * cw + 2));
  const caret = `<rect class="caret" x="${x + 2}" y="${y - size * 0.82}" width="${size * 0.5}" height="${size * 1.02}" rx="2" fill="${caretColor}">
  <animate attributeName="x" dur="${T.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${c.keyTimes}" values="${c.values}"/>
</rect>`;
  return { defs: clips.join('\n'), body: `${texts.join('\n')}\n${caret}` };
}

// ---------------------------------------------------------------- banner
function banner(t) {
  const W = 1200;
  const H = 440;
  const dark = t.name === 'dark';

  // Floating isometric cluster, coloured along the aurora gradient.
  const N = 5;
  const s = 30;
  const ox = 975;
  const oy = 92;
  const cells = [];
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const d = Math.hypot(i - 2, j - 2);
      cells.push({ i, j, h: 18 + Math.max(0, 70 - d * 24) + ((i * 5 + j * 3) % 4) * 6 });
    }
  }
  cells.sort((p, q) => p.i + p.j - (q.i + q.j) || p.i - q.i);
  const cubes = cells
    .map(({ i, j, h }) => {
      const { x, y } = isoPoint(i, j, s, ox, oy);
      const top = mix([t.warm[0], ...t.aurora], (i + j) / (2 * (N - 1)));
      return `<g class="f f${(i + j) % 5}">${isoBlock({ x, y, s, h, top, left: shade(top, dark ? -0.22 : -0.1), right: shade(top, dark ? -0.42 : -0.24), gap: 0.1 })}</g>`;
    })
    .join('\n');

  const tw = typewriter({
    phrases: [
      'criando APIs REST com NestJS e Laravel',
      'entregando portais em Vue e React',
      'publicando apps Android com Capacitor',
      'automatizando CI/CD com GitHub Actions',
      'modelando dados em PostgreSQL',
    ],
    x: 112,
    y: 318,
    size: 21,
    color: t.text,
    caretColor: t.aurora[2],
    id: 'tw',
  });

  const blobs = [
    { cx: 140, cy: 60, r: 230, c: t.blobs[0], a: 'b1' },
    { cx: 620, cy: 0, r: 200, c: t.blobs[1], a: 'b2' },
    { cx: 1060, cy: 140, r: 240, c: t.blobs[2], a: 'b3' },
    { cx: 420, cy: 330, r: 200, c: t.blobs[3], a: 'b4' },
  ]
    .map((b) => `<circle class="${b.a}" cx="${b.cx}" cy="${b.cy}" r="${b.r}" fill="${b.c}"/>`)
    .join('');

  const waveBack = wavePath({ width: W, base: 372, amp: 16, period: 600, toY: H });
  const waveMid = wavePath({ width: W, base: 384, amp: 12, period: 400, phase: 1.3, toY: H });
  const waveFront = wavePath({ width: W, base: 396, amp: 9, period: 300, phase: 2.1, toY: H });

  const style = `
.b1 { animation: drift1 16s ease-in-out infinite alternate; }
.b2 { animation: drift2 19s ease-in-out infinite alternate; }
.b3 { animation: drift3 14s ease-in-out infinite alternate; }
.b4 { animation: drift4 21s ease-in-out infinite alternate; }
@keyframes drift1 { to { transform: translate(120px, 60px); } }
@keyframes drift2 { to { transform: translate(-140px, 90px); } }
@keyframes drift3 { to { transform: translate(-90px, -50px); } }
@keyframes drift4 { to { transform: translate(160px, -40px); } }
.f { animation: float 5s ease-in-out infinite; }
${[0, 1, 2, 3, 4].map((k) => `.f${k} { animation-delay: ${(-k * 0.6).toFixed(1)}s; }`).join('\n')}
@keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
.wb { animation: slide 18s linear infinite; }
.wm { animation: slide 12s linear infinite reverse; }
.wf { animation: slide 26s linear infinite; }
@keyframes slide { from { transform: translateX(0); } to { transform: translateX(-${W}px); } }
.caret { animation: blink 1s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.in1 { animation: rise 0.9s 0.1s cubic-bezier(.2,.8,.2,1) backwards; }
.in2 { animation: rise 0.9s 0.35s cubic-bezier(.2,.8,.2,1) backwards; }
.in3 { animation: rise 0.9s 0.6s cubic-bezier(.2,.8,.2,1) backwards; }
@keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }`;

  const body = `<defs>
  ${gradient('bg', dark ? ['#0A0E1E', '#0D1117'] : ['#F5F3FF', '#FFFFFF'], { x2: 0, y2: 1 })}
  ${gradient('name', [t.warm[0], ...t.aurora], { animate: 8 })}
  ${gradient('wave', [t.warm[0], ...t.aurora], { animate: 10 })}
  ${gradient('line', [t.aurora[0], t.aurora[2], t.warm[0]])}
  <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter>
  <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="1.3" cy="1.3" r="1.3" fill="${dark ? '#FFFFFF' : '#1E1B4B'}" fill-opacity="${dark ? 0.07 : 0.07}"/></pattern>
  ${tw.defs}
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<g filter="url(#blur)" opacity="${t.blobOpacity}">${blobs}</g>
<rect width="${W}" height="${H}" fill="url(#dots)"/>
<ellipse cx="${ox}" cy="${oy + 150}" rx="190" ry="44" fill="none" stroke="url(#line)" stroke-width="1.4" stroke-opacity="0.6" stroke-dasharray="4 8"/>
<circle r="5" fill="${t.warm[0]}"><animateMotion dur="9s" repeatCount="indefinite" path="M${ox - 190},${oy + 150} a190,44 0 1,0 380,0 a190,44 0 1,0 -380,0"/></circle>
${cubes}
<g class="in1">
  <text x="84" y="126" class="mono" font-size="19" fill="${t.muted}"><tspan fill="${t.aurora[2]}">&gt;</tspan> olá, mundo! eu sou</text>
</g>
<g class="in2">
  <text x="78" y="214" font-size="84" font-weight="800" fill="url(#name)" letter-spacing="-3">${esc(PROFILE.name)}</text>
</g>
<g class="in3">
  <text x="84" y="266" font-size="28" font-weight="600" fill="${t.text}">${esc(PROFILE.role)}<tspan fill="${t.faint}" font-weight="300">  |  </tspan><tspan fill="${t.muted}" font-weight="500">${esc(PROFILE.track)}</tspan></text>
  <text x="84" y="318" class="mono" font-size="21" fill="${t.warm[0]}">$</text>
  ${tw.body}
</g>
<path class="wb" d="${waveBack}" fill="url(#wave)" fill-opacity="${dark ? 0.35 : 0.3}"/>
<path class="wm" d="${waveMid}" fill="url(#wave)" fill-opacity="${dark ? 0.55 : 0.45}"/>
<path class="wf" d="${waveFront}" fill="${t.page}"/>`;

  return svgDoc({
    width: W,
    height: H,
    title: `${PROFILE.name} — ${PROFILE.role} | ${PROFILE.track}`,
    desc: 'Banner animado: nome em gradiente aurora, linha digitando as áreas de atuação e cubos isométricos flutuando.',
    style,
    body,
  });
}

// ---------------------------------------------------------------- section headers
function sectionHeader(label, t) {
  const W = 900;
  const H = 70;
  const tx = 62;
  const textW = label.length * 36 * 0.5;
  const cube = isoBlock({ x: 24, y: 14, s: 24, h: 16, top: t.aurora[1], left: t.aurora[0], right: shade(t.aurora[0], -0.35), gap: 0 });
  const body = `<defs>
  ${gradient('txt', [t.warm[0], ...t.aurora], { animate: 9 })}
  ${gradient('rule', [t.aurora[2], t.aurora[0]])}
  <linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="${t.aurora[1]}" stop-opacity="0.9"/><stop offset="1" stop-color="${t.aurora[0]}" stop-opacity="0"/></linearGradient>
</defs>
<g class="spin">${cube}</g>
<text x="${tx}" y="47" font-size="36" font-weight="800" fill="url(#txt)" letter-spacing="-0.8">${esc(label)}</text>
<rect class="grow" x="${r1(tx + textW + 16)}" y="34" width="${r1(W - tx - textW - 20)}" height="2" rx="1" fill="url(#fade)"/>`;
  const style = `
.spin { transform-origin: 24px 34px; animation: bob 4s ease-in-out infinite; }
@keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
.grow { transform-box: fill-box; transform-origin: left; animation: grow 1.2s cubic-bezier(.2,.8,.2,1) backwards; }
@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }`;
  return svgDoc({ width: W, height: H, title: label, desc: `Título de seção: ${label}`, style, body });
}

// ---------------------------------------------------------------- about card
function aboutCard(t) {
  const W = 1200;
  const LH = 36;
  const top = 108;
  const H = top + ABOUT_CODE.length * LH + 34;
  const c = t.code;
  const colorOf = { k: c.keyword, n: c.name, p: c.punct, y: c.key, s: c.string, c: c.comment };
  const lines = ABOUT_CODE.map((tokens, i) => {
    const y = top + i * LH;
    const spans = tokens.map(([k, v]) => `<tspan fill="${colorOf[k]}"${k === 'c' ? ' font-style="italic"' : ''}>${esc(v)}</tspan>`).join('');
    return `<g class="ln" style="animation-delay:${(0.15 + i * 0.11).toFixed(2)}s">
  <text x="44" y="${y}" class="mono" font-size="16" fill="${t.faint}" text-anchor="end">${i + 1}</text>
  <text x="74" y="${y}" class="mono" font-size="21" xml:space="preserve">${spans}</text>
</g>`;
  }).join('\n');
  const lastLen = ABOUT_CODE.at(-1).map(([, v]) => v).join('').length;
  const caretX = 74 + lastLen * 21 * 0.6 + 4;
  const caretY = top + (ABOUT_CODE.length - 1) * LH;
  const body = `<defs>
  ${gradient('edge', [t.warm[0], ...t.aurora], { animate: 10 })}
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60"/></filter>
  <clipPath id="win"><rect x="0" y="0" width="${W}" height="${H}" rx="20"/></clipPath>
</defs>
<g clip-path="url(#win)">
  <rect width="${W}" height="${H}" fill="${c.bg}"/>
  <g filter="url(#glow)" opacity="${t.name === 'dark' ? 0.35 : 0.3}">
    <circle cx="1080" cy="${H - 40}" r="170" fill="${t.blobs[0]}"/>
    <circle cx="900" cy="60" r="130" fill="${t.blobs[2]}"/>
  </g>
  <rect width="${W}" height="54" fill="${c.bar}"/>
  <rect width="${W}" height="3" fill="url(#edge)"/>
  <circle cx="30" cy="28" r="7" fill="#FF5F57"/><circle cx="54" cy="28" r="7" fill="#FEBC2E"/><circle cx="78" cy="28" r="7" fill="#28C840"/>
  <g transform="translate(112 12)">
    <rect width="150" height="42" rx="8" fill="${c.bg}"/>
    <rect x="14" y="13" width="16" height="16" rx="3" fill="#3178C6"/>
    <text x="22" y="25.5" text-anchor="middle" class="mono" font-size="9" font-weight="700" fill="#FFFFFF">TS</text>
    <text x="40" y="26" class="mono" font-size="15" fill="${t.text}">sobre.ts</text>
  </g>
  <text x="${W - 28}" y="33" text-anchor="end" class="mono" font-size="14" fill="${t.faint}">TypeScript · UTF-8</text>
  ${lines}
  <rect class="caret" x="${r1(caretX)}" y="${caretY - 18}" width="11" height="23" rx="2" fill="${t.aurora[2]}"/>
</g>
<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="20" fill="none" stroke="${t.border}" stroke-width="1.5"/>`;
  const style = `
.ln { animation: type 0.5s cubic-bezier(.2,.8,.2,1) backwards; }
@keyframes type { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: none; } }
.caret { animation: blink 1s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }`;
  const plain = ABOUT_CODE.map((l) => l.map(([, v]) => v).join('')).join(' ');
  return svgDoc({ width: W, height: H, title: 'Sobre mim', desc: plain, style, body });
}

// ---------------------------------------------------------------- stack tiles
const SI = new Map(
  Object.values(simpleIcons)
    .filter((i) => i && typeof i === 'object' && i.slug)
    .map((i) => [i.slug, i]),
);
const FALLBACK_COLORS = { 'AWS CDK': '#FF9900', Playwright: '#2EAD33', CodeQL: '#A78BFA', SQL: '#60A5FA' };

function tile(item) {
  const S = 64;
  const data = item.icon ? SI.get(item.icon) : null;
  let color = data ? `#${data.hex}` : FALLBACK_COLORS[item.label] || '#A78BFA';
  if (luminance(color) < 0.06) color = '#F1F3FF';
  const glyph = icon(item.icon, { x: 18, y: 18, size: 28, color, label: item.label });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" role="img" aria-label="${esc(item.label)}">
<title>${esc(item.label)}</title>
<style>text { font-family: ${FONT_MONO}; }</style>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#161C33"/><stop offset="1" stop-color="#0B0F1F"/></linearGradient>
  <radialGradient id="glow" cx="0.5" cy="0" r="0.9"><stop offset="0" stop-color="${color}" stop-opacity="0.45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
</defs>
<rect x="1" y="1" width="${S - 2}" height="${S - 2}" rx="16" fill="url(#bg)"/>
<rect x="1" y="1" width="${S - 2}" height="${S - 2}" rx="16" fill="url(#glow)"/>
<rect x="1" y="1" width="${S - 2}" height="${S - 2}" rx="16" fill="none" stroke="${color}" stroke-opacity="0.55" stroke-width="1.5"/>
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

// ---------------------------------------------------------------- project illustrations
function windowFrame(x, y, w, h, t, inner) {
  return `<g transform="translate(${x} ${y})">
  <rect width="${w}" height="${h}" rx="14" fill="${t.surface2}" stroke="${t.border}" stroke-width="1.5"/>
  <circle cx="18" cy="17" r="4.5" fill="#FF5F57"/><circle cx="33" cy="17" r="4.5" fill="#FEBC2E"/><circle cx="48" cy="17" r="4.5" fill="#28C840"/>
  <rect x="66" y="10" width="${w - 84}" height="14" rx="7" fill="${t.grid}"/>
  ${inner}
</g>`;
}

function illustration(p, t) {
  const [a, b] = p.colors;
  const line = (w, y, x = 20, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="9" rx="4.5" fill="${t.faint}" fill-opacity="${0.35 * o}"/>`;
  if (p.art === 'health') {
    const ecg = 'M20,120 L90,120 L104,96 L118,146 L134,70 L150,134 L162,120 L240,120';
    return `${windowFrame(780, 46, 270, 200, t, `
    ${line(110, 46)}${line(70, 64)}
    <path d="${ecg}" fill="none" stroke="url(#pg)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" class="ecg"/>
    <rect x="20" y="160" width="70" height="22" rx="11" fill="url(#pg)"/>
    ${line(90, 167, 104)}`)}
  <g transform="translate(1030 104)">
    <rect width="104" height="176" rx="18" fill="${t.surface}" stroke="url(#pg)" stroke-width="2"/>
    <rect x="38" y="10" width="28" height="5" rx="2.5" fill="${t.border}"/>
    <g class="beat" transform="translate(52 66)"><path d="M0,14 C-26,-6 -14,-26 0,-12 C14,-26 26,-6 0,14 Z" fill="url(#pg)"/></g>
    <rect x="16" y="104" width="72" height="8" rx="4" fill="${t.faint}" fill-opacity="0.35"/>
    <rect x="16" y="120" width="52" height="8" rx="4" fill="${t.faint}" fill-opacity="0.25"/>
    <rect x="16" y="142" width="72" height="20" rx="10" fill="url(#pg)" fill-opacity="0.85"/>
  </g>`;
  }
  if (p.art === 'tree') {
    const nodes = [
      [960, 70, 18],
      [880, 150, 14],
      [1040, 150, 14],
      [830, 230, 10],
      [920, 230, 10],
      [1000, 230, 10],
      [1090, 230, 10],
    ];
    const links = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
    const linkSvg = links
      .map(([i, j], k) => {
        const [x1, y1] = nodes[i];
        const [x2, y2] = nodes[j];
        const d = `M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}`;
        return `<path d="${d}" fill="none" stroke="${t.border}" stroke-width="2"/>
<circle r="4" fill="${k % 2 ? b : a}"><animateMotion dur="2.4s" begin="${(k * 0.4).toFixed(1)}s" repeatCount="indefinite" path="${d}"/></circle>`;
      })
      .join('\n');
    const nodeSvg = nodes
      .map(([x, y, rr], k) => `<circle cx="${x}" cy="${y}" r="${rr + 7}" fill="url(#pg)" fill-opacity="0.18"/><circle cx="${x}" cy="${y}" r="${rr}" fill="${k === 0 ? 'url(#pg)' : t.surface2}" stroke="url(#pg)" stroke-width="2.5"/>`)
      .join('\n');
    return `${linkSvg}\n${nodeSvg}`;
  }
  if (p.art === 'landing') {
    return windowFrame(790, 40, 340, 230, t, `
    <rect x="16" y="38" width="308" height="82" rx="10" fill="url(#pg)" fill-opacity="0.9"/>
    <rect x="32" y="56" width="140" height="12" rx="6" fill="#FFFFFF" fill-opacity="0.9"/>
    <rect x="32" y="76" width="96" height="9" rx="4.5" fill="#FFFFFF" fill-opacity="0.6"/>
    <rect class="cta" x="32" y="94" width="78" height="16" rx="8" fill="#FFFFFF"/>
    ${[0, 1, 2].map((k) => `<g transform="translate(${16 + k * 106} 134)"><rect width="96" height="78" rx="10" fill="${t.surface}" stroke="${t.border}"/><circle cx="20" cy="22" r="9" fill="${k === 1 ? b : a}" fill-opacity="0.85"/><rect x="12" y="42" width="64" height="7" rx="3.5" fill="${t.faint}" fill-opacity="0.35"/><rect x="12" y="56" width="44" height="7" rx="3.5" fill="${t.faint}" fill-opacity="0.25"/></g>`).join('')}`);
  }
  // chat
  const bubbles = [
    { x: 800, y: 52, w: 190, right: false },
    { x: 940, y: 104, w: 190, right: true },
    { x: 800, y: 156, w: 220, right: false },
    { x: 980, y: 208, w: 150, right: true },
  ];
  return bubbles
    .map((bb, k) => {
      const fill = bb.right ? 'url(#pg)' : t.surface2;
      const txt = bb.right ? '#FFFFFF' : t.faint;
      return `<g class="msg" style="animation-delay:${(k * 0.9).toFixed(1)}s">
  <rect x="${bb.x}" y="${bb.y}" width="${bb.w}" height="40" rx="20" fill="${fill}" stroke="${bb.right ? 'none' : t.border}"/>
  <rect x="${bb.x + 18}" y="${bb.y + 13}" width="${bb.w * 0.55}" height="6" rx="3" fill="${txt}" fill-opacity="0.75"/>
  <rect x="${bb.x + 18}" y="${bb.y + 23}" width="${bb.w * 0.35}" height="6" rx="3" fill="${txt}" fill-opacity="0.5"/>
</g>`;
    })
    .join('\n');
}

// ---------------------------------------------------------------- project cards
function wrap(text, max) {
  const words = text.split(' ');
  const lines = [''];
  for (const w of words) {
    if ((lines.at(-1) + ' ' + w).trim().length > max) lines.push(w);
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + w).trim();
  }
  return lines;
}

function projectCard(p, t, index) {
  const W = 1200;
  const H = 316;
  const dark = t.name === 'dark';
  const [a, b] = p.colors;
  let cx = 56;
  const chips = p.stack
    .map((label) => {
      const base = TECH_COLORS[label] || a;
      const fg = dark ? shade(base, 0.35) : shade(base, -0.35);
      const w = textWidth(label, 15, { mono: true }) + 26;
      const g = `<g transform="translate(${r1(cx)} 252)"><rect width="${r1(w)}" height="32" rx="16" fill="${base}" fill-opacity="${dark ? 0.16 : 0.12}" stroke="${base}" stroke-opacity="0.55"/><text x="${r1(w / 2)}" y="21" text-anchor="middle" class="mono" font-size="15" font-weight="600" fill="${fg}">${esc(label)}</text></g>`;
      cx += w + 9;
      return g;
    })
    .join('');
  const tagline = wrap(p.tagline, 58)
    .map((l, k) => `<text x="56" y="${170 + k * 27}" font-size="20" fill="${t.muted}">${esc(l)}</text>`)
    .join('');
  const num = String(index + 1).padStart(2, '0');
  const body = `<defs>
  ${gradient('pg', [a, b], { x2: 1, y2: 1 })}
  ${gradient('edge', [a, b, a], { animate: 6 })}
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="55"/></filter>
  <clipPath id="card"><rect width="${W}" height="${H}" rx="24"/></clipPath>
</defs>
<g clip-path="url(#card)">
  <rect width="${W}" height="${H}" fill="${t.surface}"/>
  <g filter="url(#glow)" opacity="${dark ? 0.45 : 0.3}">
    <circle cx="980" cy="150" r="170" fill="${a}"/>
    <circle cx="1160" cy="300" r="120" fill="${b}"/>
  </g>
  ${illustration(p, t)}
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="23" fill="none" stroke="url(#edge)" stroke-width="2"/>
<circle cx="78" cy="62" r="22" fill="url(#pg)"/>
<text x="78" y="68.5" text-anchor="middle" class="mono" font-size="17" font-weight="700" fill="#FFFFFF">${num}</text>
<text x="114" y="68" class="mono" font-size="15" fill="${t.muted}" letter-spacing="0.8">${esc(p.kind.toUpperCase())}</text>
<text x="54" y="134" font-size="42" font-weight="800" fill="${t.text}" letter-spacing="-1.2">${esc(p.name)}</text>
${tagline}
<text x="56" y="${170 + 2 * 27 + 4}" class="mono" font-size="15" font-weight="600" fill="url(#pg)">${esc(p.facts.join('  ·  '))}</text>
${chips}`;
  const style = `
.ecg { stroke-dasharray: 420; animation: ecg 2.8s linear infinite; }
@keyframes ecg { from { stroke-dashoffset: 420; } to { stroke-dashoffset: -420; } }
.beat { animation: beat 1.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes beat { 0%, 100% { transform: translate(52px, 66px) scale(1); } 15% { transform: translate(52px, 66px) scale(1.18); } 30% { transform: translate(52px, 66px) scale(1); } }
.cta { animation: pulse 2s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: 0.55; } }
.msg { animation: pop 4.8s ease-in-out infinite backwards; }
@keyframes pop { 0% { opacity: 0; transform: translateY(8px); } 12%, 85% { opacity: 1; transform: none; } 100% { opacity: 0; } }`;
  return svgDoc({
    width: W,
    height: H,
    title: p.name,
    desc: `${p.kind}. ${p.tagline} Stack: ${p.stack.join(', ')}.`,
    style,
    body,
  });
}

// ---------------------------------------------------------------- footer
function footer(t) {
  const W = 1200;
  const H = 150;
  const dark = t.name === 'dark';
  // Echo of the banner waves: page colour on top, aurora rising from the bottom.
  const flip = (d) => `<path d="${d}"`;
  const w1 = wavePath({ width: W, base: 84, amp: 14, period: 600, toY: H });
  const w2 = wavePath({ width: W, base: 98, amp: 10, period: 400, phase: 1.1, toY: H });
  const w3 = wavePath({ width: W, base: 110, amp: 8, period: 300, phase: 2.4, toY: H });
  const body = `<defs>${gradient('wave', [t.warm[0], ...t.aurora], { animate: 10 })}</defs>
<rect width="${W}" height="${H}" fill="${t.page}"/>
<g class="wb">${flip(w1)} fill="url(#wave)" fill-opacity="${dark ? 0.3 : 0.25}"/></g>
<g class="wm">${flip(w2)} fill="url(#wave)" fill-opacity="${dark ? 0.55 : 0.45}"/></g>
<g class="wf">${flip(w3)} fill="url(#wave)" fill-opacity="0.9"/></g>
<text x="${W / 2}" y="${H - 22}" text-anchor="middle" class="mono" font-size="15" fill="#FFFFFF" fill-opacity="0.95">obrigado pela visita — gerado com Node.js e GitHub Actions</text>`;
  const style = `
.wb { animation: slide 20s linear infinite; }
.wm { animation: slide 14s linear infinite reverse; }
.wf { animation: slide 28s linear infinite; }
@keyframes slide { from { transform: translateX(0); } to { transform: translateX(-${W}px); } }`;
  return svgDoc({ width: W, height: H, title: 'Rodapé', desc: 'Ondas aurora animadas fechando o perfil.', style, body });
}

// ---------------------------------------------------------------- contact button
function button(label, t) {
  const W = Math.round(textWidth(label, 18, { mono: true }) + 96);
  const H = 56;
  const gh = SI.get('github');
  const body = `<defs>${gradient('bg', [t.warm[0], ...t.aurora], { animate: 6 })}</defs>
<rect width="${W}" height="${H}" rx="28" fill="url(#bg)"/>
<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="26" fill="${t.page}" fill-opacity="0.82"/>
<path transform="translate(24 16) scale(1)" fill="${t.text}" d="${gh.path}"/>
<text x="62" y="34.5" class="mono" font-size="18" font-weight="600" fill="${t.text}">${esc(label)}</text>`;
  return svgDoc({ width: W, height: H, title: label, desc: `Botão de link: ${label}`, body });
}

// ---------------------------------------------------------------- run
for (const dir of ['assets/icons', 'assets/projects', 'assets/sections', 'assets/banners']) {
  rmSync(join(ROOT, dir), { recursive: true, force: true });
}

for (const t of Object.values(THEMES)) {
  out(`assets/banners/banner-${t.name}.svg`, banner(t));
  out(`assets/banners/footer-${t.name}.svg`, footer(t));
  out(`assets/sections/about-card-${t.name}.svg`, aboutCard(t));
  for (const [key, label] of Object.entries(SECTIONS)) out(`assets/sections/${key}-${t.name}.svg`, sectionHeader(label, t));
  PROJECTS.forEach((p, i) => out(`assets/projects/${p.slug}-${t.name}.svg`, projectCard(p, t, i)));
  out(`assets/sections/btn-github-${t.name}.svg`, button('github.com/alecohypes', t));
}
for (const group of STACK) {
  for (const item of group.items) out(`assets/icons/${tileName(item.label)}.svg`, tile(item));
}
console.log('static assets generated');
