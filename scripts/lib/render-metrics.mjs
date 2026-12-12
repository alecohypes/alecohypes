// Renderers for the data-driven cards. Pure functions of the metrics object and a theme.
import { esc, svgDoc, shade, mix, fmt } from './theme.mjs';
import { ledDefs, LED_CSS, sevenSeg, sevenSegWidth } from './led.mjs';
import { chamfer, panel } from './panel.mjs';

const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const r1 = (n) => Math.round(n * 10) / 10;

// Languages are ranked by share and coloured along the LED palette (labels carry the names).
const LANG_PALETTE = ['#FF2B1C', '#FF6B12', '#FFA024', '#FFD08A', '#B5130B', '#C9763A', '#8F837D', '#5E5551'];

// Label in a panel header: small amber mono caps after a lit indicator square.
const header = (t, text, y = 52) =>
  `<rect x="48" y="${y - 11}" width="8" height="8" fill="${t.led.red}"/><text x="66" y="${y}" class="mono" font-size="15" fill="${t.led.amber}" letter-spacing="1.8">${esc(text)}</text>`;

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
    const top = c.count > 0 ? mix(t.ramp, ratio) : t.empty;
    let s = '';
    if (h > 0) {
      s += `<polygon points="${pts([p01, p11, up(p11, h), up(p01, h)])}" fill="${shade(top, -0.38)}"/>`;
      s += `<polygon points="${pts([p10, p11, up(p11, h), up(p10, h)])}" fill="${shade(top, -0.6)}"/>`;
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
  const slab = `<polygon points="${pts([c01, c11, down(c11), down(c01)])}" fill="#0A0808"/>
<polygon points="${pts([c10, c11, down(c11), down(c10)])}" fill="#060505"/>
<polygon points="${pts([c00, c10, c11, c01])}" fill="#100E0E" stroke="${t.border}" stroke-width="1"/>
<polyline points="${pts([c01, c11])}" fill="none" stroke="${t.led.orange}" stroke-opacity="0.45" stroke-width="1.2"/>`;
  const shadow = `<ellipse cx="${r1((c01[0] + c11[0]) / 2)}" cy="${r1(c11[1] + 26)}" rx="520" ry="26" fill="#000000" fill-opacity="0.6" filter="url(#soft)"/>`;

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

  const statBlock = (x, value, unit, label, tone, delay) => {
    const v = String(value);
    const h = 40;
    return `${sevenSeg(v, { x, y: 128, h, t, tone, delay })}
${unit ? `<text x="${r1(x + sevenSegWidth(v, h) + 12)}" y="166" class="mono" font-size="16" fill="${t.muted}">${esc(unit)}</text>` : ''}
<text x="${x}" y="194" class="mono" font-size="14" fill="${t.muted}">${esc(label)}</text>`;
  };
  const plural = (n, w) => `${w}${n === 1 ? '' : 's'}`;

  const style = `${LED_CSS}
.w { animation: rise 0.9s cubic-bezier(.2,.8,.2,1) backwards; }
${Array.from({ length: 54 }, (_, k) => `.w${k} { animation-delay: ${(k * 0.03).toFixed(3)}s; }`).join('\n')}
@keyframes rise { from { transform: translateY(26px); } to { transform: translateY(0); } }`;

  const pn = panel(W, H, t, { c: 30, glow: ['0.55', '0.7', '0.6'] });
  const legend = t.ramp.map((c, k) => `<rect x="${100 + k * 26}" y="676" width="20" height="12" fill="${c}"/>`).join('');
  const body = `<defs>
  ${ledDefs(t)}
  ${pn.defs}
  <filter id="soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="16"/></filter>
</defs>
${pn.back}
<g clip-path="url(#pnlC)">
  ${shadow}
  ${slab}
  ${cells.map(block).join('\n')}
  ${months}
  ${weekdays}
</g>
${pn.frame}
${header(t, 'CONTRIBUIÇÕES · ÚLTIMOS 12 MESES', 60)}
<text x="48" y="100" font-size="28" font-weight="700" fill="${t.text}">Um bloco por dia, altura pelo volume</text>
${statBlock(52, fmt(m.lastYear.total), '', 'contribuições no último ano', 'red', 0)}
${statBlock(380, m.lastYear.current, plural(m.lastYear.current, 'dia'), 'sequência atual', 'amber', 0.15)}
${statBlock(640, m.lastYear.longest, plural(m.lastYear.longest, 'dia'), 'maior sequência', 'amber', 0.3)}
${statBlock(900, fmt(m.lastYear.activeDays), '', 'dias ativos', 'amber', 0.45)}
<text x="48" y="687" class="mono" font-size="13" fill="${t.muted}">Menos</text>
${legend}
<text x="${100 + t.ramp.length * 26 + 4}" y="687" class="mono" font-size="13" fill="${t.muted}">Mais</text>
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
  spark: (c) => `<path d="M0,-10 L3,-3 L10,0 L3,3 L0,10 L-3,3 L-10,0 L-3,-3 Z" fill="${c}"/>`,
  commit: (c) => `<rect x="-5" y="-5" width="10" height="10" fill="none" stroke="${c}" stroke-width="2.4"/><path d="M-12,0 H-5 M5,0 H12" stroke="${c}" stroke-width="2.4"/>`,
  pr: (c) => `<rect x="-8" y="-10" width="6" height="6" fill="none" stroke="${c}" stroke-width="2"/><rect x="-8" y="4" width="6" height="6" fill="none" stroke="${c}" stroke-width="2"/><rect x="3" y="4" width="6" height="6" fill="none" stroke="${c}" stroke-width="2"/><path d="M-5,-4 V4 M6,4 V-7 H-1" fill="none" stroke="${c}" stroke-width="2"/>`,
  repo: (c) => `<path d="M-8,-10 H7 V8 H-8 Z M-8,3 H7" fill="none" stroke="${c}" stroke-width="2.2"/>`,
  flame: (c) => `<path d="M0,-11 L7,-2 L7,5 L3,10 L-3,10 L-7,5 L-7,0 L-3,-4 L-1,1 L2,-3 Z" fill="${c}"/>`,
};

export function statsCard(m, t) {
  const W = 1200;
  const H = 300;
  const L = t.led;
  const tiles = [
    { v: fmt(m.allTime.contributions), u: '', l: 'contribuições', s: `desde ${m.accountCreated.slice(5, 7)}/${m.accountCreated.slice(0, 4)}`, tone: 'red', g: 'spark' },
    { v: fmt(m.allTime.commits), u: '', l: 'commits', s: 'contados pelo GitHub', tone: 'amber', g: 'commit' },
    { v: fmt(m.pullRequestsAuthored), u: '', l: 'pull requests', s: `${fmt(m.pullRequestsMerged)} com merge`, tone: 'amber', g: 'pr' },
    { v: fmt(m.publicRepos), u: '', l: 'repos públicos', s: 'próprios, sem forks', tone: 'amber', g: 'repo' },
    { v: String(m.lastYear.longest), u: m.lastYear.longest === 1 ? 'dia' : 'dias', l: 'maior sequência', s: `melhor dia: ${WEEKDAYS[m.lastYear.bestWeekday]}`, tone: 'amber', g: 'flame' },
  ];
  const tw = (W - 96 - 4 * 18) / 5;
  const tileSvg = tiles
    .map((x, k) => {
      const tx = 48 + k * (tw + 18);
      // Position on the outer group, animation on the inner one: a CSS transform would
      // otherwise replace the translate() attribute while the animation runs.
      return `<g transform="translate(${r1(tx)} 76)"><g class="tile" style="animation-delay:${(k * 0.12).toFixed(2)}s">
  <path d="${chamfer(r1(tw), 150, 14, 0.5)}" fill="${t.surface2}" stroke="${t.border}"/>
  <rect x="14" y="0" width="${r1(tw - 28)}" height="2" fill="${x.tone === 'red' ? L.red : L.orange}" fill-opacity="0.8"/>
  <g transform="translate(${r1(tw - 34)} 34)">${GLYPHS[x.g](t.muted)}</g>
  ${sevenSeg(x.v, { x: 20, y: 30, h: 46, t, tone: x.tone, delay: 0.2 + k * 0.12 })}
  ${x.u ? `<text x="${r1(20 + sevenSegWidth(x.v, 46) + 10)}" y="76" class="mono" font-size="15" fill="${t.muted}">${esc(x.u)}</text>` : ''}
  <text x="20" y="114" class="mono" font-size="15" font-weight="600" fill="${t.text}">${esc(x.l)}</text>
  <text x="20" y="134" class="mono" font-size="12.5" fill="${t.faint}">${esc(x.s)}</text>
</g></g>`;
    })
    .join('\n');
  const scopeNote =
    m.scope === 'owner'
      ? 'Inclui atividade privada visível ao dono do perfil.'
      : m.allTime.restricted > 0
        ? `Inclui ${fmt(m.allTime.restricted)} contribuições privadas (só a contagem); commits e PRs são de repos públicos.`
        : 'Somente dados públicos; a atividade privada aparece quando ativada no perfil.';
  const pn = panel(W, H, t, { c: 26, glow: ['0.15', '0.2', '0.5'] });
  const body = `<defs>
  ${ledDefs(t)}
  ${pn.defs}
</defs>
${pn.back}
${pn.frame}
${header(t, 'MÉTRICAS DO GITHUB')}
${tileSvg}
<text x="48" y="256" class="mono" font-size="13" fill="${t.faint}">Commits são um tipo de contribuição; contribuições também incluem pull requests, issues, revisões e novos repos.</text>
<text x="48" y="278" class="mono" font-size="13" fill="${t.faint}">${esc(scopeNote)} Fonte: API GraphQL do GitHub.</text>`;
  const style = `${LED_CSS}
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
  const cx = 170;
  const cy = 162;
  const R = 82;
  const C = 2 * Math.PI * R;
  let acc = 0;
  const arcs = m.languages
    .map((l, k) => {
      const len = Math.max(0.5, l.share * C - 3);
      const seg = `<circle class="arc" style="animation-delay:${(k * 0.12).toFixed(2)}s" cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${LANG_PALETTE[k % LANG_PALETTE.length]}" stroke-width="26" stroke-dasharray="${r1(len)} ${r1(C)}" stroke-dashoffset="${r1(-acc)}" transform="rotate(-90 ${cx} ${cy})"/>`;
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
      const color = LANG_PALETTE[k % LANG_PALETTE.length];
      const barW = 380;
      return `<rect x="${x}" y="${y - 13}" width="12" height="12" fill="${color}"/>
<text x="${x + 24}" y="${y}" font-size="18" font-weight="600" fill="${t.text}">${esc(l.name)}</text>
<text x="${x + barW}" y="${y}" text-anchor="end" class="mono" font-size="15" fill="${t.muted}">${(l.share * 100).toFixed(1)}%</text>
<rect x="${x}" y="${y + 10}" width="${barW}" height="6" fill="${t.grid}"/>
<rect class="bar" style="animation-delay:${(0.2 + k * 0.1).toFixed(2)}s" x="${x}" y="${y + 10}" width="${r1(Math.max(4, l.share * barW))}" height="6" fill="${color}"/>`;
    })
    .join('\n');
  const pn = panel(W, H, t, { c: 26, glow: ['0.14', '0.55', '0.35'] });
  const pct = (topLang.share * 100).toFixed(0);
  const segH = 30;
  const pctW = sevenSegWidth(pct, segH) + 16;
  const body = `<defs>
  ${ledDefs(t)}
  ${pn.defs}
</defs>
${pn.back}
${pn.frame}
${header(t, 'LINGUAGENS')}
<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${t.grid}" stroke-width="26"/>
${arcs}
${sevenSeg(pct, { x: r1(cx - pctW / 2), y: cy - 26, h: segH, t, tone: 'amber' })}
<text x="${r1(cx + pctW / 2 - 12)}" y="${cy + 4}" class="mono" font-size="16" fill="${t.muted}">%</text>
<text x="${cx}" y="${cy + 28}" text-anchor="middle" class="mono" font-size="13" fill="${t.muted}">${esc(topLang.name)}</text>
${legend}
<text x="48" y="282" class="mono" font-size="12.5" fill="${t.faint}">Por tamanho de código em ${m.languageRepoCount} repositórios meus ou em que contribuí (repositório inteiro, não só minhas linhas).</text>`;
  const style = `${LED_CSS}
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
