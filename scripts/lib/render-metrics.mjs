// Renderers for the data-driven cards. Pure functions of the metrics object and a theme.
import { esc, svgDoc, shade, mix, gradient, fmt } from './theme.mjs';

const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const r1 = (n) => Math.round(n * 10) / 10;

// GitHub Linguist colours, so languages are recognisable at a glance.
const LANG_COLORS = {
  TypeScript: '#3178C6', JavaScript: '#F1E05A', Java: '#B07219', Python: '#3572A5', HTML: '#E34C26',
  CSS: '#663399', PHP: '#4F5D95', Vue: '#41B883', Shell: '#89E051', Kotlin: '#A97BFF', Dockerfile: '#384D54',
  SCSS: '#C6538C', Blade: '#F7523F', 'C++': '#F34B7D', C: '#555555', Other: '#8B949E',
};

function glowBlobs(t, list, opacity) {
  return `<g filter="url(#glow)" opacity="${opacity}">${list.map(([cx, cy, r, c]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`).join('')}</g>`;
}
const glowFilter = (sd) => `<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;

// ---------------------------------------------------------------- 3D chart
// Oblique projection: weeks run left to right with a shallow slope and weekdays recede
// towards the viewer, so 53 weeks fill the card as a wide slab instead of a thin
// diagonal ribbon. Visible faces are top, front (+weekday) and right (+week).
export function chart3d(m, t) {
  const W = 1200;
  const H = 730;
  const A = [17.6, 2.2]; // one week step
  const B = [-5.6, 12.6]; // one weekday step
  const ox = 156;
  const oy = 352;
  const maxH = 132;
  const GAP = 0.14;
  const dark = t.name === 'dark';
  const days = m.days;
  const max = Math.max(1, ...days.map((d) => d.count));

  const P = (i, j) => [ox + i * A[0] + j * B[0], oy + i * A[1] + j * B[1]];
  const pts = (list) => list.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ');
  const up = ([x, y], h) => [x, y - h];

  const cells = [];
  let week = 0;
  days.forEach((d, idx) => {
    if (idx > 0 && d.weekday === 0) week++;
    cells.push({ ...d, i: week, j: d.weekday });
  });
  const weeks = week + 1;
  // Back to front: rows further away (small weekday) first, then left to right.
  cells.sort((a, b) => a.j - b.j || a.i - b.i);

  const block = (c) => {
    const g0 = GAP / 2;
    const g1 = 1 - GAP / 2;
    const p00 = P(c.i + g0, c.j + g0);
    const p10 = P(c.i + g1, c.j + g0);
    const p11 = P(c.i + g1, c.j + g1);
    const p01 = P(c.i + g0, c.j + g1);
    const ratio = Math.sqrt(c.count / max);
    const h = c.count > 0 ? 8 + (maxH - 8) * ratio : 0;
    const top = c.count > 0 ? mix(t.ramp, ratio) : dark ? '#1F2742' : '#E3E8F4';
    let s = '';
    if (h > 0) {
      s += `<polygon points="${pts([p01, p11, up(p11, h), up(p01, h)])}" fill="${shade(top, dark ? -0.28 : -0.16)}"/>`;
      s += `<polygon points="${pts([p10, p11, up(p11, h), up(p10, h)])}" fill="${shade(top, dark ? -0.46 : -0.3)}"/>`;
    }
    s += `<polygon points="${pts([up(p00, h), up(p10, h), up(p11, h), up(p01, h)])}" fill="${top}"/>`;
    const label = `${c.date}: ${c.count} contribution${c.count === 1 ? '' : 's'}`;
    return c.count > 0 ? `<g class="w w${c.i}"><title>${label}</title>${s}</g>` : `<g><title>${label}</title>${s}</g>`;
  };

  // Solid base slab under the whole calendar.
  const T = 14;
  const pad = 0.35;
  const c00 = P(-pad, -pad);
  const c10 = P(weeks + pad, -pad);
  const c11 = P(weeks + pad, 7 + pad);
  const c01 = P(-pad, 7 + pad);
  const down = ([x, y]) => [x, y + T];
  const slab = `<polygon points="${pts([c01, c11, down(c11), down(c01)])}" fill="${dark ? '#0A0F1F' : '#DCE2F2'}"/>
<polygon points="${pts([c10, c11, down(c11), down(c10)])}" fill="${dark ? '#070B17' : '#CBD3EA'}"/>
<polygon points="${pts([c00, c10, c11, c01])}" fill="${dark ? '#0F1424' : '#F7F8FD'}" stroke="${t.border}" stroke-width="1"/>`;
  const shadow = `<ellipse cx="${r1((c01[0] + c11[0]) / 2)}" cy="${r1(c11[1] + 26)}" rx="520" ry="26" fill="${dark ? '#000000' : '#1E1B4B'}" fill-opacity="${dark ? 0.45 : 0.08}" filter="url(#soft)"/>`;

  const seen = new Set();
  const months = cells
    .filter((c) => Number(c.date.slice(8, 10)) <= 7 && !seen.has(c.date.slice(0, 7)) && seen.add(c.date.slice(0, 7)))
    .map((c) => {
      const [x, y] = P(c.i + 0.5, 7 + pad);
      return `<text x="${r1(x - 4)}" y="${r1(y + T + 24)}" class="mono" font-size="13" fill="${t.muted}" text-anchor="middle">${MONTHS[Number(c.date.slice(5, 7)) - 1]}</text>`;
    })
    .join('');
  const weekdays = [
    [1, 'seg'],
    [3, 'qua'],
    [5, 'sex'],
  ]
    .map(([j, l]) => {
      const [x, y] = P(-pad, j + 0.5);
      return `<text x="${r1(x - 10)}" y="${r1(y + 4)}" class="mono" font-size="12" fill="${t.faint}" text-anchor="end">${l}</text>`;
    })
    .join('');

  const statBlock = (x, value, unit, label, gid) => `<g transform="translate(${x} 160)">
  <text y="0" font-size="40" font-weight="800" fill="url(#${gid})" letter-spacing="-1">${value}${unit ? `<tspan font-size="19" font-weight="600" fill="${t.muted}"> ${unit}</tspan>` : ''}</text>
  <text y="26" class="mono" font-size="14" fill="${t.muted}">${esc(label)}</text>
</g>`;
  const plural = (n, w) => `${w}${n === 1 ? '' : 's'}`;

  const style = `
.w { animation: rise 0.9s cubic-bezier(.2,.8,.2,1) backwards; }
${Array.from({ length: 54 }, (_, k) => `.w${k} { animation-delay: ${(k * 0.03).toFixed(3)}s; }`).join('\n')}
@keyframes rise { from { transform: translateY(26px); } to { transform: translateY(0); } }`;

  const body = `<defs>
  ${glowFilter(80)}
  <filter id="soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="16"/></filter>
  ${gradient('g1', [t.aurora[0], t.aurora[2]])}
  ${gradient('g2', [t.aurora[2], t.aurora[3]])}
  ${gradient('g3', [t.warm[1], t.warm[0]])}
  ${gradient('g4', [t.aurora[1], t.aurora[0]])}
  ${gradient('title', [t.warm[0], ...t.aurora], { animate: 9 })}
  ${gradient('legend', t.ramp)}
  <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="1.3" cy="1.3" r="1.3" fill="${t.faint}" fill-opacity="0.18"/></pattern>
  <clipPath id="card"><rect width="${W}" height="${H}" rx="24"/></clipPath>
</defs>
<g clip-path="url(#card)">
  <rect width="${W}" height="${H}" fill="${t.surface}"/>
  ${glowBlobs(t, [[220, 320, 220, t.blobs[0]], [640, 560, 260, t.blobs[2]], [1060, 320, 200, t.blobs[3]]], dark ? 0.3 : 0.32)}
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  ${shadow}
  ${slab}
  ${cells.map(block).join('\n')}
  ${months}
  ${weekdays}
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="23" fill="none" stroke="${t.border}" stroke-width="1.5"/>
<text x="48" y="60" class="mono" font-size="15" fill="${t.muted}" letter-spacing="1.5">CONTRIBUIÇÕES · ÚLTIMOS 12 MESES</text>
<text x="46" y="100" font-size="32" font-weight="800" fill="url(#title)" letter-spacing="-0.8">Um bloco por dia, altura pelo volume</text>
${statBlock(48, fmt(m.lastYear.total), '', 'contribuições no último ano', 'g1')}
${statBlock(380, m.lastYear.current, plural(m.lastYear.current, 'dia'), 'sequência atual', 'g3')}
${statBlock(640, m.lastYear.longest, plural(m.lastYear.longest, 'dia'), 'maior sequência', 'g4')}
${statBlock(900, fmt(m.lastYear.activeDays), '', 'dias ativos', 'g2')}
<text x="48" y="687" class="mono" font-size="13" fill="${t.muted}">Menos</text>
<rect x="94" y="675" width="150" height="14" rx="7" fill="url(#legend)"/>
<text x="254" y="687" class="mono" font-size="13" fill="${t.muted}">Mais</text>
<text x="${W - 48}" y="687" text-anchor="end" class="mono" font-size="12" fill="${t.faint}">Fonte: API GraphQL do GitHub · calendário de contribuições · até ${esc(days.at(-1)?.date ?? '')}</text>`;

  return svgDoc({
    width: W,
    height: H,
    title: `${m.login} — gráfico 3D de contribuições`,
    desc: `Gráfico 3D das contribuições diárias no GitHub nos últimos 12 meses: ${m.lastYear.total} contribuições, maior sequência de ${m.lastYear.longest} dias.`,
    style,
    body,
  });
}

// ---------------------------------------------------------------- stats card
const GLYPHS = {
  spark: '<path d="M0,-11 L3,-3 L11,0 L3,3 L0,11 L-3,3 L-11,0 L-3,-3 Z" fill="#FFFFFF"/>',
  commit: '<circle r="5" fill="none" stroke="#FFFFFF" stroke-width="2.6"/><path d="M-12,0 H-5 M5,0 H12" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>',
  pr: '<circle cx="-5" cy="-7" r="3" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><circle cx="-5" cy="7" r="3" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><circle cx="6" cy="7" r="3" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M-5,-4 V4 M6,4 V-3 Q6,-7 2,-7 H0" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>',
  repo: '<path d="M-8,-10 H7 V8 H-6 Q-8,8 -8,6 Z M-8,6 Q-8,3 -5,3 H7" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round"/>',
  flame: '<path d="M0,-11 C6,-4 9,0 7,5 C5,10 -5,10 -7,5 C-8,1 -5,-2 -3,-4 C-3,0 -1,1 0,1 C2,-2 1,-6 0,-11 Z" fill="#FFFFFF"/>',
};

export function statsCard(m, t) {
  const W = 1200;
  const H = 300;
  const dark = t.name === 'dark';
  const tiles = [
    { v: fmt(m.allTime.contributions), l: 'contribuições', s: `desde ${m.accountCreated.slice(5, 7)}/${m.accountCreated.slice(0, 4)}`, c: [t.aurora[0], t.aurora[1]], g: 'spark' },
    { v: fmt(m.allTime.commits), l: 'commits', s: 'contados pelo GitHub', c: [t.aurora[3], t.aurora[2]], g: 'commit' },
    { v: fmt(m.pullRequestsAuthored), l: 'pull requests', s: `${fmt(m.pullRequestsMerged)} com merge`, c: [t.aurora[0], t.warm[0]], g: 'pr' },
    { v: fmt(m.publicRepos), l: 'repos públicos', s: 'próprios, sem forks', c: [t.aurora[1], t.aurora[2]], g: 'repo' },
    { v: `${m.lastYear.longest}d`, l: 'maior sequência', s: `melhor dia: ${WEEKDAYS[m.lastYear.bestWeekday]}`, c: [t.warm[1], t.warm[0]], g: 'flame' },
  ];
  const tw = (W - 96 - 4 * 18) / 5;
  const defs = tiles.map((x, k) => gradient(`t${k}`, x.c, { x2: 1, y2: 1 })).join('\n');
  const tileSvg = tiles
    .map((x, k) => {
      const tx = 48 + k * (tw + 18);
      // Position on the outer group, animation on the inner one: a CSS transform would
      // otherwise replace the translate() attribute while the animation runs.
      return `<g transform="translate(${r1(tx)} 76)"><g class="tile" style="animation-delay:${(k * 0.12).toFixed(2)}s">
  <rect width="${r1(tw)}" height="150" rx="18" fill="${t.surface2}" stroke="${t.border}"/>
  <rect x="18" y="0" width="${r1(tw - 36)}" height="3" rx="1.5" fill="url(#t${k})"/>
  <circle cx="40" cy="44" r="21" fill="url(#t${k})"/>
  <g transform="translate(40 44)">${GLYPHS[x.g]}</g>
  <text x="20" y="104" font-size="38" font-weight="800" fill="url(#t${k})" letter-spacing="-1">${esc(x.v)}</text>
  <text x="20" y="128" class="mono" font-size="15" font-weight="600" fill="${t.text}">${esc(x.l)}</text>
  <text x="20" y="144" class="mono" font-size="12.5" fill="${t.faint}">${esc(x.s)}</text>
</g></g>`;
    })
    .join('\n');
  const scopeNote =
    m.scope === 'owner'
      ? 'Inclui atividade privada visível ao dono do perfil.'
      : m.allTime.restricted > 0
        ? `Inclui ${fmt(m.allTime.restricted)} contribuições privadas (só a contagem); commits e PRs são de repos públicos.`
        : 'Somente dados públicos; a atividade privada aparece quando ativada no perfil.';
  const body = `<defs>
  ${glowFilter(60)}
  ${defs}
  ${gradient('title', [t.warm[0], ...t.aurora], { animate: 9 })}
  <clipPath id="card"><rect width="${W}" height="${H}" rx="24"/></clipPath>
</defs>
<g clip-path="url(#card)">
  <rect width="${W}" height="${H}" fill="${t.surface}"/>
  ${glowBlobs(t, [[160, 40, 150, t.blobs[0]], [1080, 260, 160, t.blobs[3]], [640, 300, 130, t.blobs[2]]], dark ? 0.3 : 0.3)}
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="23" fill="none" stroke="${t.border}" stroke-width="1.5"/>
<text x="48" y="52" class="mono" font-size="15" fill="${t.muted}" letter-spacing="1.5">MÉTRICAS DO GITHUB</text>
${tileSvg}
<text x="48" y="256" class="mono" font-size="13" fill="${t.faint}">Commits são um tipo de contribuição; contribuições também incluem pull requests, issues, revisões e novos repos.</text>
<text x="48" y="278" class="mono" font-size="13" fill="${t.faint}">${esc(scopeNote)} Fonte: API GraphQL do GitHub.</text>`;
  const style = `
.tile { animation: up 0.8s cubic-bezier(.2,.8,.2,1) backwards; }
@keyframes up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; } }`;
  return svgDoc({
    width: W,
    height: H,
    title: `${m.login} — métricas do GitHub`,
    desc: tiles.map((x) => `${x.v} ${x.l}`).join(', '),
    style,
    body,
  });
}

// ---------------------------------------------------------------- languages card
export function languagesCard(m, t) {
  const W = 1200;
  const H = 300;
  const dark = t.name === 'dark';
  const cx = 170;
  const cy = 162;
  const R = 82;
  const C = 2 * Math.PI * R;
  let acc = 0;
  const arcs = m.languages
    .map((l, k) => {
      const len = Math.max(0.5, l.share * C - 3);
      const seg = `<circle class="arc" style="animation-delay:${(k * 0.12).toFixed(2)}s" cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${LANG_COLORS[l.name] || mix(t.aurora, k / 6)}" stroke-width="28" stroke-dasharray="${r1(len)} ${r1(C)}" stroke-dashoffset="${r1(-acc)}" transform="rotate(-90 ${cx} ${cy})"/>`;
      acc += l.share * C;
      return seg;
    })
    .join('\n');
  const topLang = m.languages[0];
  const colX = [330, 770];
  const rows = Math.ceil(m.languages.length / 2);
  const legend = m.languages
    .map((l, k) => {
      const x = colX[Math.floor(k / rows)];
      const y = 92 + (k % rows) * 46;
      const color = LANG_COLORS[l.name] || mix(t.aurora, k / 6);
      const barW = 380;
      return `<circle cx="${x + 7}" cy="${y - 6}" r="7" fill="${color}"/>
<text x="${x + 24}" y="${y}" font-size="18" font-weight="600" fill="${t.text}">${esc(l.name)}</text>
<text x="${x + barW}" y="${y}" text-anchor="end" class="mono" font-size="15" fill="${t.muted}">${(l.share * 100).toFixed(1)}%</text>
<rect x="${x}" y="${y + 10}" width="${barW}" height="7" rx="3.5" fill="${t.grid}"/>
<rect class="bar" style="animation-delay:${(0.2 + k * 0.1).toFixed(2)}s" x="${x}" y="${y + 10}" width="${r1(Math.max(4, l.share * barW))}" height="7" rx="3.5" fill="${color}"/>`;
    })
    .join('\n');
  const body = `<defs>
  ${glowFilter(60)}
  <clipPath id="card"><rect width="${W}" height="${H}" rx="24"/></clipPath>
</defs>
<g clip-path="url(#card)">
  <rect width="${W}" height="${H}" fill="${t.surface}"/>
  ${glowBlobs(t, [[170, 160, 140, t.blobs[1]], [1100, 40, 140, t.blobs[0]]], dark ? 0.3 : 0.3)}
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="23" fill="none" stroke="${t.border}" stroke-width="1.5"/>
<text x="48" y="52" class="mono" font-size="15" fill="${t.muted}" letter-spacing="1.5">LINGUAGENS</text>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${t.grid}" stroke-width="28"/>
${arcs}
<text x="${cx}" y="${cy + 2}" text-anchor="middle" font-size="30" font-weight="800" fill="${t.text}">${(topLang.share * 100).toFixed(0)}%</text>
<text x="${cx}" y="${cy + 24}" text-anchor="middle" class="mono" font-size="13" fill="${t.muted}">${esc(topLang.name)}</text>
${legend}
<text x="48" y="282" class="mono" font-size="12.5" fill="${t.faint}">Por tamanho de código em ${m.languageRepoCount} repositórios meus ou em que contribuí (repositório inteiro, não só minhas linhas).</text>`;
  const style = `
.arc { animation: fadein 0.8s ease-out backwards; }
@keyframes fadein { from { opacity: 0; } to { opacity: 1; } }
.bar { transform-box: fill-box; transform-origin: left; animation: grow 1s cubic-bezier(.2,.8,.2,1) backwards; }
@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }`;
  return svgDoc({
    width: W,
    height: H,
    title: `${m.login} — linguagens`,
    desc: m.languages.map((l) => `${l.name} ${(l.share * 100).toFixed(1)}%`).join(', '),
    style,
    body,
  });
}
