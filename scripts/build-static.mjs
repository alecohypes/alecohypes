// Generates the static visual assets: banner, section headers, about card, stack tiles,
// project cards and footer — each in dark and light variants.
// Output is deterministic, so CI can verify that committed assets match the sources.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as simpleIcons from 'simple-icons';
import { THEMES, FONT_MONO, esc, svgDoc, textWidth } from './lib/theme.mjs';
import { ledText, ledWidth, ledDefs, LED_CSS, sevenSeg } from './lib/led.mjs';
import { icon } from './lib/icons.mjs';
import { chamfer, panel } from './lib/panel.mjs';
import { PROFILE, STACK, PROJECTS, ABOUT_CODE, SECTIONS } from './content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (rel, content) => {
  const file = join(ROOT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
};
const r1 = (n) => Math.round(n * 10) / 10;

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
  const caret = `<rect class="caret" x="${x + 2}" y="${y - size * 0.82}" width="${size * 0.5}" height="${size * 1.02}" fill="${caretColor}">
  <animate attributeName="x" dur="${T.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${c.keyTimes}" values="${c.values}"/>
</rect>`;
  return { defs: clips.join('\n'), body: `${texts.join('\n')}\n${caret}` };
}

const CARET_CSS = `
.caret { animation: blink 1s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }`;

// ---------------------------------------------------------------- banner
function banner(t) {
  const W = 1200;
  const H = 420;
  const L = t.led;
  const pn = panel(W, H, t, { c: 34, glow: ['0.3', '0.45', '0.55'] });
  const name = PROFILE.name.toUpperCase();
  const nameSize = 66;
  const nameWide = 1.14;
  const nameW = ledWidth(name, nameSize, nameWide);
  const role = PROFILE.role.toUpperCase();
  const roleSize = 22;
  const roleW = ledWidth(role, roleSize);

  const tw = typewriter({
    phrases: [
      'criando APIs REST com NestJS e Laravel',
      'entregando portais em Vue e React',
      'publicando apps Android com Capacitor',
      'automatizando CI/CD com GitHub Actions',
      'modelando dados em PostgreSQL',
    ],
    x: 112,
    y: 352,
    size: 20,
    color: t.text,
    caretColor: L.amber,
    id: 'tw',
  });

  // Thin rule under the name: a lit red lead-in, then a dim amber line ending in a notch.
  const ruleY = 250;
  const ruleEnd = 84 + nameW;
  const rule = `<path d="M84,${ruleY} H${r1(ruleEnd - 14)} L${r1(ruleEnd)},${ruleY - 10}" fill="none" stroke="${L.amber}" stroke-opacity="0.35" stroke-width="1.5"/>
<rect class="sweep" x="84" y="${ruleY - 1.5}" width="90" height="3" fill="${L.red}"/>`;


  // Synthwave horizon: a striped sun setting behind a neon perspective grid.
  const HZ = 342;
  const SX = 1088;
  const SR = 90;
  const stripes = [0, 1, 2, 3, 4, 5]
    .map((k) => {
      const y = HZ - 44 + k * 9;
      return `<rect x="${SX - SR}" y="${y}" width="${SR * 2}" height="${2 + k * 1.4}" fill="#000000"/>`;
    })
    .join('');
  const vlines = Array.from({ length: 15 }, (_, k) => {
    const x = 720 + k * 40;
    return `<line x1="${SX + (x - SX) * 0.08}" y1="${HZ}" x2="${SX + (x - SX) * 2.4}" y2="${H}"/>`;
  }).join('');
  const hlines = [4, 10, 19, 31, 47, 68, 94]
    .map((d) => `<line x1="700" y1="${HZ + d}" x2="${W}" y2="${HZ + d}"/>`)
    .join('');
  const synthDefs = `<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD166"/><stop offset="0.5" stop-color="#FF8A3D"/><stop offset="1" stop-color="#FF2E97"/></linearGradient>
  <mask id="sunMask"><rect x="${SX - SR}" y="${HZ - SR}" width="${SR * 2}" height="${SR}" fill="#FFFFFF"/>${stripes}</mask>
  <linearGradient id="floorFade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.35" stop-color="#FFFFFF" stop-opacity="1"/></linearGradient>
  <mask id="floorMask"><rect x="700" y="${HZ}" width="${W - 700}" height="${H - HZ}" fill="url(#floorFade)"/></mask>
  <clipPath id="sky"><rect x="${SX - 260}" y="${HZ - 260}" width="520" height="260"/></clipPath>
  <filter id="sunGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>`;
  const synth = `<g clip-path="url(#pnlC)">
  <circle class="hum" cx="${SX}" cy="${HZ}" r="${SR + 10}" fill="#FF2E97" opacity="0.45" filter="url(#sunGlow)" clip-path="url(#sky)"/>
  <circle cx="${SX}" cy="${HZ}" r="${SR}" fill="url(#sun)" mask="url(#sunMask)"/>
  <rect x="700" y="${HZ}" width="${W - 700}" height="${H - HZ}" fill="#120624"/>
  <g mask="url(#floorMask)" stroke="#FF2E97" stroke-width="1.4" stroke-opacity="0.75">
    <line x1="700" y1="${HZ}" x2="${W}" y2="${HZ}" stroke="#FF8A3D" stroke-width="2"/>
    ${vlines}
    <g class="floor">${hlines}</g>
  </g>
</g>`;
  const style = `${LED_CSS}${CARET_CSS}
.floor { animation: floor 2.4s linear infinite; }
@keyframes floor { from { transform: translateY(0); } to { transform: translateY(6px); } }
.sweep { animation: sweep 7s cubic-bezier(.6,0,.4,1) infinite; }
@keyframes sweep { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(${r1(nameW - 120)}px); } }
.fade { animation: fade 0.9s 1.1s ease-out backwards; }
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }`;

  const body = `<defs>
  ${ledDefs(t)}
  ${pn.defs}
  <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48,0 H0 V48" fill="none" stroke="#FFFFFF" stroke-opacity="0.028"/></pattern>
  ${tw.defs}
  ${synthDefs}
</defs>
${pn.back}
<path d="${chamfer(W, H, 34)}" fill="url(#grid)"/>
${synth}
${pn.frame}
<text x="84" y="104" class="mono" font-size="17" fill="${t.muted}" letter-spacing="1"><tspan fill="${L.amber}">&gt;</tspan> olá, mundo! eu sou</text>
<text x="${W - 56}" y="70" text-anchor="end" class="mono" font-size="14" fill="${t.faint}" letter-spacing="1.5">GITHUB.COM/${esc(PROFILE.login.toUpperCase())}</text>
${ledText(name, { x: 84, y: 146, size: nameSize, t, tone: 'red', skew: -10, weight: 1.1, wide: nameWide, delay: 0.1 })}
${rule}
${ledText(role, { x: 86, y: 280, size: roleSize, t, tone: 'amber', skew: -10, depth: false, delay: 0.7 })}
<g class="fade">
  <text x="${r1(86 + roleW + 26)}" y="302" font-size="24" fill="${t.muted}"><tspan fill="${t.faint}">|</tspan>  ${esc(PROFILE.track)}</text>
  <text x="84" y="352" class="mono" font-size="20" fill="${L.amber}">$</text>
  ${tw.body}
</g>`;

  return svgDoc({
    width: W,
    height: H,
    title: `${PROFILE.name} — ${PROFILE.role} | ${PROFILE.track}`,
    desc: 'Banner em painel preto fosco: nome em letreiro de LED vermelho, cargo em LED âmbar e uma linha digitando as áreas de atuação.',
    style,
    body,
  });
}

// ---------------------------------------------------------------- section headers
function sectionHeader(label, t) {
  const W = 900;
  const H = 64;
  const L = t.led;
  const text = label.toUpperCase();
  const size = 24;
  const tx = 66;
  const textW = ledWidth(text, size);
  // Three slanted bars as the section marker.
  const bars = [L.red, L.orange, L.amber]
    .map((c, k) => `<path d="M${16 + k * 12},46 L${25 + k * 12},18 H${31 + k * 12} L${22 + k * 12},46 Z" fill="${c}" fill-opacity="${0.95 - k * 0.2}"/>`)
    .join('');
  const plateW = r1(tx + textW + 24);
  const ruleX = r1(plateW + 10);
  const body = `<defs>
  ${ledDefs(t)}
  <linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="${L.amber}" stop-opacity="0.7"/><stop offset="1" stop-color="${L.amber}" stop-opacity="0"/></linearGradient>
</defs>
<path d="${chamfer(plateW, H, 14, 0.75)}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
<path d="M14.75,0.75 L0.75,14.75" stroke="${L.orange}" stroke-width="2" stroke-opacity="0.75"/>
${bars}
${ledText(text, { x: tx, y: 20, size, t, tone: 'amber', skew: -9, depth: false })}
<rect class="grow" x="${ruleX}" y="31" width="${r1(W - ruleX - 4)}" height="1.5" fill="url(#fade)"/>
<rect x="${ruleX}" y="28" width="6" height="7.5" fill="${L.red}"/>`;
  const style = `${LED_CSS}
.grow { transform-box: fill-box; transform-origin: left; animation: grow 1.2s 0.4s cubic-bezier(.2,.8,.2,1) backwards; }
@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }`;
  return svgDoc({ width: W, height: H, title: label, desc: `Título de seção: ${label}`, style, body });
}

// ---------------------------------------------------------------- about card
function aboutCard(t) {
  const W = 1200;
  const LH = 36;
  const top = 112;
  const H = top + ABOUT_CODE.length * LH + 30;
  const L = t.led;
  const c = t.code;
  const pn = panel(W, H, t, { c: 26, glow: ['0.9', '0.9', '0.5'] });
  const colorOf = { k: c.keyword, n: c.name, p: c.punct, y: c.key, s: c.string, c: c.comment };
  const lines = ABOUT_CODE.map((tokens, i) => {
    const y = top + i * LH;
    const spans = tokens.map(([k, v]) => `<tspan fill="${colorOf[k]}"${k === 'c' ? ' font-style="italic"' : ''}>${esc(v)}</tspan>`).join('');
    return `<g class="ln" style="animation-delay:${(0.15 + i * 0.11).toFixed(2)}s">
  <text x="52" y="${y}" class="mono" font-size="16" fill="${t.faint}" text-anchor="end">${String(i + 1).padStart(2, '0')}</text>
  <text x="80" y="${y}" class="mono" font-size="21" xml:space="preserve">${spans}</text>
</g>`;
  }).join('\n');
  const lastLen = ABOUT_CODE.at(-1).map(([, v]) => v).join('').length;
  const caretX = 80 + lastLen * 21 * 0.6 + 4;
  const caretY = top + (ABOUT_CODE.length - 1) * LH;
  // Status LEDs in place of window buttons: two lit, one dim.
  const leds = [L.red, L.orange, L.off]
    .map((col, k) => `<rect x="${30 + k * 20}" y="22" width="11" height="11" fill="${col}"/>`)
    .join('');
  const body = `<defs>
  ${pn.defs}
  <linearGradient id="edge" x1="0" x2="1"><stop offset="0" stop-color="${L.red}"/><stop offset="0.5" stop-color="${L.orange}"/><stop offset="1" stop-color="${L.amber}" stop-opacity="0"/></linearGradient>
</defs>
${pn.back}
<g clip-path="url(#pnlC)">
  <rect width="${W}" height="56" fill="${c.bar}"/>
  <rect y="55" width="${W}" height="1" fill="${t.border}"/>
  <rect y="55" width="420" height="1.5" fill="url(#edge)"/>
</g>
${leds}
<g transform="translate(112 12)">
  <path d="M0,44 V8 L8,0 H156 V44" fill="${c.bg}" stroke="${t.border}"/>
  <rect x="16" y="14" width="20" height="16" fill="none" stroke="${L.amber}" stroke-width="1.4"/>
  <text x="26" y="26" text-anchor="middle" class="mono" font-size="9" font-weight="700" fill="${L.amber}">TS</text>
  <text x="46" y="27" class="mono" font-size="15" fill="${t.text}">sobre.ts</text>
</g>
<text x="${W - 34}" y="34" text-anchor="end" class="mono" font-size="13" fill="${t.faint}" letter-spacing="1">TYPESCRIPT · UTF-8</text>
${lines}
<rect class="caret" x="${r1(caretX)}" y="${caretY - 18}" width="11" height="23" fill="${L.amber}"/>
${pn.frame}`;
  const style = `${CARET_CSS}
.ln { animation: type 0.5s cubic-bezier(.2,.8,.2,1) backwards; }
@keyframes type { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: none; } }`;
  const plain = ABOUT_CODE.map((l) => l.map(([, v]) => v).join('')).join(' ');
  return svgDoc({ width: W, height: H, title: 'Sobre mim', desc: plain, style, body });
}

// ---------------------------------------------------------------- stack tiles
const SI = new Map(
  Object.values(simpleIcons)
    .filter((i) => i && typeof i === 'object' && i.slug)
    .map((i) => [i.slug, i]),
);

// Every tile uses the same amber LED colour so the stack reads as one instrument panel.
function tile(item, t) {
  const S = 64;
  const L = t.led;
  const glyph = icon(item.icon, { x: 18, y: 18, size: 28, color: L.amber, label: item.label });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" role="img" aria-label="${esc(item.label)}">
<title>${esc(item.label)}</title>
<style>text { font-family: ${FONT_MONO}; }</style>
<path d="${chamfer(S, S, 12, 1)}" fill="${t.surface2}" stroke="${t.border}" stroke-width="1.5"/>
<path d="M13,1 L1,13" stroke="${L.orange}" stroke-width="2"/>
<rect x="50" y="8" width="5" height="5" fill="${L.red}"/>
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
// Line-art screens drawn in the same LED palette as the rest of the panel.
function windowFrame(x, y, w, h, t, inner) {
  const L = t.led;
  return `<g transform="translate(${x} ${y})">
  <path d="${chamfer(w, h, 12)}" fill="${t.surface2}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="16" y="13" width="8" height="8" fill="${L.red}"/><rect x="30" y="13" width="8" height="8" fill="${L.orange}"/><rect x="44" y="13" width="8" height="8" fill="${L.off}"/>
  <rect x="66" y="12" width="${w - 84}" height="10" fill="${t.grid}"/>
  ${inner}
</g>`;
}

function illustration(p, t) {
  const L = t.led;
  const line = (w, y, x = 20, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="8" fill="${t.faint}" fill-opacity="${0.35 * o}"/>`;
  if (p.art === 'health') {
    const ecg = 'M20,120 L90,120 L104,96 L118,146 L134,70 L150,134 L162,120 L240,120';
    return `${windowFrame(780, 46, 270, 200, t, `
    ${line(110, 46)}${line(70, 64)}
    <path d="${ecg}" fill="none" stroke="${L.red}" stroke-width="7" stroke-opacity="0.25" stroke-linejoin="miter"/>
    <path d="${ecg}" fill="none" stroke="url(#pg)" stroke-width="3" stroke-linejoin="miter" class="ecg"/>
    <rect x="20" y="160" width="70" height="20" fill="url(#pg)"/>
    ${line(90, 166, 104)}`)}
  <g transform="translate(1030 104)">
    <path d="${chamfer(104, 176, 14)}" fill="${t.surface}" stroke="${L.orange}" stroke-opacity="0.7" stroke-width="1.6"/>
    <rect x="38" y="10" width="28" height="4" fill="${t.border}"/>
    <g class="beat" transform="translate(52 66)"><path d="M0,14 L-16,-2 L-16,-10 L-9,-16 L0,-8 L9,-16 L16,-10 L16,-2 Z" fill="url(#pg)"/></g>
    <rect x="16" y="104" width="72" height="7" fill="${t.faint}" fill-opacity="0.35"/>
    <rect x="16" y="119" width="52" height="7" fill="${t.faint}" fill-opacity="0.25"/>
    <rect x="16" y="142" width="72" height="18" fill="url(#pg)" fill-opacity="0.85"/>
  </g>`;
  }
  if (p.art === 'tree') {
    const nodes = [
      [960, 70, 16],
      [880, 150, 12],
      [1040, 150, 12],
      [830, 230, 9],
      [920, 230, 9],
      [1000, 230, 9],
      [1090, 230, 9],
    ];
    const links = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
    const linkSvg = links
      .map(([i, j], k) => {
        const [x1, y1] = nodes[i];
        const [x2, y2] = nodes[j];
        const my = (y1 + y2) / 2;
        const d = `M${x1},${y1} V${my} H${x2} V${y2}`;
        return `<path d="${d}" fill="none" stroke="${t.border}" stroke-width="2"/>
<rect x="-3" y="-3" width="6" height="6" fill="${k % 2 ? L.amber : L.red}"><animateMotion dur="2.4s" begin="${(k * 0.4).toFixed(1)}s" repeatCount="indefinite" path="${d}"/></rect>`;
      })
      .join('\n');
    const nodeSvg = nodes
      .map(([x, y, rr], k) => `<rect x="${x - rr}" y="${y - rr}" width="${rr * 2}" height="${rr * 2}" transform="rotate(45 ${x} ${y})" fill="${k === 0 ? 'url(#pg)' : t.surface2}" stroke="url(#pg)" stroke-width="2"/>`)
      .join('\n');
    return `${linkSvg}\n${nodeSvg}`;
  }
  if (p.art === 'landing') {
    return windowFrame(790, 40, 340, 230, t, `
    <rect x="16" y="38" width="308" height="82" fill="url(#pg)" fill-opacity="0.85"/>
    <rect x="32" y="56" width="140" height="11" fill="${L.core}" fill-opacity="0.9"/>
    <rect x="32" y="75" width="96" height="8" fill="${L.core}" fill-opacity="0.6"/>
    <rect class="cta" x="32" y="94" width="78" height="15" fill="${t.surface}"/>
    ${[0, 1, 2].map((k) => `<g transform="translate(${16 + k * 106} 134)"><path d="${chamfer(96, 78, 10)}" fill="${t.surface}" stroke="${t.border}"/><rect x="12" y="13" width="16" height="16" fill="${k === 1 ? L.amber : L.red}" fill-opacity="0.85"/><rect x="12" y="42" width="64" height="6" fill="${t.faint}" fill-opacity="0.35"/><rect x="12" y="56" width="44" height="6" fill="${t.faint}" fill-opacity="0.25"/></g>`).join('')}`);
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
      const txt = bb.right ? L.core : t.faint;
      return `<g class="msg" style="animation-delay:${(k * 0.9).toFixed(1)}s">
  <path transform="translate(${bb.x} ${bb.y})" d="${chamfer(bb.w, 40, 10)}" fill="${fill}" stroke="${bb.right ? 'none' : t.border}"/>
  <rect x="${bb.x + 18}" y="${bb.y + 12}" width="${bb.w * 0.55}" height="6" fill="${txt}" fill-opacity="0.75"/>
  <rect x="${bb.x + 18}" y="${bb.y + 23}" width="${bb.w * 0.35}" height="6" fill="${txt}" fill-opacity="0.5"/>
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
  const L = t.led;
  const pn = panel(W, H, t, { c: 26, glow: ['0.82', '0.5', '0.45'] });
  let cx = 56;
  const chips = p.stack
    .map((label) => {
      const w = textWidth(label, 14, { mono: true }) + 26;
      const g = `<g transform="translate(${r1(cx)} 254)"><path d="${chamfer(r1(w), 30, 7)}" fill="${t.surface2}" stroke="${t.border}" stroke-width="1.2"/><rect x="0" y="12" width="2" height="6" fill="${L.orange}"/><text x="${r1(w / 2)}" y="20" text-anchor="middle" class="mono" font-size="14" fill="${t.text}">${esc(label)}</text></g>`;
      cx += w + 9;
      return g;
    })
    .join('');
  const tagline = wrap(p.tagline, 58)
    .map((l, k) => `<text x="56" y="${172 + k * 27}" font-size="20" fill="${t.muted}">${esc(l)}</text>`)
    .join('');
  const num = String(index + 1).padStart(2, '0');
  const title = p.name.toUpperCase();
  const size = Math.min(28, (700 / ledWidth(title, 28)) * 28);
  const body = `<defs>
  ${ledDefs(t)}
  ${pn.defs}
  <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${L.red}"/><stop offset="1" stop-color="${L.amber}"/></linearGradient>
</defs>
${pn.back}
<g clip-path="url(#pnlC)">${illustration(p, t)}</g>
${pn.frame}
${sevenSeg(num, { x: 56, y: 40, h: 34, t, tone: 'red' })}
<text x="118" y="62" class="mono" font-size="14" fill="${t.muted}" letter-spacing="1.2">${esc(p.kind.toUpperCase())}</text>
${ledText(title, { x: 56, y: 98, size: r1(size), t, tone: 'amber', skew: -9, depth: false, delay: 0.2 })}
${tagline}
<text x="56" y="${172 + 2 * 27 + 4}" class="mono" font-size="15" fill="${L.amber}">${esc(p.facts.join('  ·  '))}</text>
${chips}`;
  const style = `${LED_CSS}
.ecg { stroke-dasharray: 420; animation: ecg 2.8s linear infinite; }
@keyframes ecg { from { stroke-dashoffset: 420; } to { stroke-dashoffset: -420; } }
.beat { animation: beat 1.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes beat { 0%, 100% { transform: translate(52px, 66px) scale(1); } 15% { transform: translate(52px, 66px) scale(1.15); } 30% { transform: translate(52px, 66px) scale(1); } }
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
  const H = 120;
  const L = t.led;
  const pn = panel(W, H, t, { c: 22 });
  const text = 'OBRIGADO PELA VISITA';
  const size = 20;
  const tw = ledWidth(text, size);
  const body = `<defs>
  ${ledDefs(t)}
  ${pn.defs}
</defs>
${pn.back}
${pn.frame}
<g clip-path="url(#pnlC)"><rect class="scan" x="-160" y="0" width="160" height="2" fill="${L.orange}"/></g>
${ledText(text, { x: r1((W - tw) / 2), y: 34, size, t, tone: 'amber', skew: -9, depth: false })}
<text x="${W / 2}" y="92" text-anchor="middle" class="mono" font-size="14" fill="${t.faint}" letter-spacing="0.5">gerado com Node.js e GitHub Actions · atualizado diariamente</text>`;
  const style = `${LED_CSS}
.scan { animation: scan 6s linear infinite; }
@keyframes scan { from { transform: translateX(0); } to { transform: translateX(${W + 160}px); } }`;
  return svgDoc({ width: W, height: H, title: 'Rodapé', desc: 'Painel de encerramento com letreiro de LED âmbar.', style, body });
}

// ---------------------------------------------------------------- contact button
function button(label, t) {
  const W = Math.round(textWidth(label, 17, { mono: true }) + 92);
  const H = 52;
  const L = t.led;
  const gh = SI.get('github');
  const body = `<path d="${chamfer(W, H, 12, 1)}" fill="${t.surface}" stroke="${L.orange}" stroke-opacity="0.8" stroke-width="1.5"/>
<path transform="translate(24 14) scale(1)" fill="${L.amber}" d="${gh.path}"/>
<text x="60" y="32" class="mono" font-size="17" fill="${t.text}">${esc(label)}</text>
<rect x="${W - 18}" y="22" width="7" height="7" fill="${L.red}"/>`;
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
  for (const item of group.items) out(`assets/icons/${tileName(item.label)}.svg`, tile(item, THEMES.dark));
}
console.log('static assets generated');
