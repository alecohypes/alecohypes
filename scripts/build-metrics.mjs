// Fetches real activity data from the GitHub GraphQL API and renders:
//   assets/contributions/contributions-3d-{dark,light}.svg  — isometric contribution chart
//   assets/contributions/stats-{dark,light}.svg             — headline metrics
//   assets/contributions/languages-{dark,light}.svg         — language distribution
//   assets/contributions/metrics.json                       — aggregated data (no repo names)
//
// Usage:
//   GITHUB_TOKEN=... node scripts/build-metrics.mjs           fetch + render
//   node scripts/build-metrics.mjs --offline                  re-render from metrics.json
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES, FONT_SANS, FONT_MONO, esc, svgDoc, shade, fmt } from './lib/theme.mjs';
import { isoBlock, isoPoint } from './lib/iso.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'assets/contributions');
const DATA_FILE = join(OUT_DIR, 'metrics.json');
const LOGIN = process.env.PROFILE_LOGIN || 'alecohypes';
const OFFLINE = process.argv.includes('--offline');

// ---------------------------------------------------------------- data
async function gql(token, query, variables = {}) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'profile-metrics-generator',
      },
      body: JSON.stringify({ query, variables }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.errors) throw new Error(`GraphQL error: ${JSON.stringify(json.errors)}`);
      return json.data;
    }
    if (attempt === 3 || res.status < 500) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
    await new Promise((r) => setTimeout(r, attempt * 2000));
  }
}

const CORE = `query($login: String!, $merged: String!) {

  user(login: $login) {
    createdAt
    publicRepos: repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) { totalCount }
    pullRequests { totalCount }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount weekday } }
      }
    }
    owned: repositories(ownerAffiliations: OWNER, isFork: false, first: 100) {
      nodes { languages(first: 12) { edges { size node { name } } } }
    }
    contributed: repositoriesContributedTo(first: 100, includeUserRepositories: false,
        contributionTypes: [COMMIT, PULL_REQUEST]) {
      nodes { isFork languages(first: 12) { edges { size node { name } } } }
    }
  }
  merged: search(query: $merged, type: ISSUE) { issueCount }
}`;

const YEAR = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalPullRequestReviewContributions
      totalRepositoryContributions
      restrictedContributionsCount
      contributionCalendar { totalContributions }
    }
  }
}`;

function streaks(days) {
  // days sorted ascending; today may still be empty without breaking the streak.
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--;
  for (; i >= 0 && days[i].count > 0; i--) current++;
  return { current, longest };
}

async function fetchMetrics(token) {
  const core = await gql(token, CORE, { login: LOGIN, merged: `author:${LOGIN} is:pr is:merged` });
  // GitHub App installation tokens (the Actions GITHUB_TOKEN) cannot resolve `viewer`.
  let viewer = '';
  try {
    viewer = (await gql(token, 'query { viewer { login } }')).viewer.login;
  } catch {
    viewer = '';
  }
  const u = core.user;
  if (!u) throw new Error(`User ${LOGIN} not found`);

  const cal = u.contributionsCollection.contributionCalendar;
  const days = cal.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, weekday: d.weekday })),
  );

  // All-time totals: one contributionsCollection per calendar year (API limit is 1 year per call).
  const start = new Date(u.createdAt);
  const now = new Date();
  const allTime = { contributions: 0, commits: 0, pullRequests: 0, issues: 0, reviews: 0, repositories: 0, restricted: 0 };
  for (let y = start.getUTCFullYear(); y <= now.getUTCFullYear(); y++) {
    const from = y === start.getUTCFullYear() ? start : new Date(Date.UTC(y, 0, 1));
    const to = y === now.getUTCFullYear() ? now : new Date(Date.UTC(y, 11, 31, 23, 59, 59));
    const r = await gql(token, YEAR, { login: LOGIN, from: from.toISOString(), to: to.toISOString() });
    const c = r.user.contributionsCollection;
    allTime.contributions += c.contributionCalendar.totalContributions;
    allTime.commits += c.totalCommitContributions;
    allTime.pullRequests += c.totalPullRequestContributions;
    allTime.issues += c.totalIssueContributions;
    allTime.reviews += c.totalPullRequestReviewContributions;
    allTime.repositories += c.totalRepositoryContributions;
    allTime.restricted += c.restrictedContributionsCount;
  }

  // Languages by code size across owned + contributed repositories (forks excluded).
  const bytes = {};
  const repos = [...u.owned.nodes, ...u.contributed.nodes.filter((n) => !n.isFork)];
  for (const repo of repos) {
    for (const e of repo.languages.edges) bytes[e.node.name] = (bytes[e.node.name] || 0) + e.size;
  }
  const total = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
  const sorted = Object.entries(bytes).sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 6).map(([name, size]) => ({ name, share: size / total }));
  const rest = sorted.slice(6).reduce((a, [, s]) => a + s, 0);
  if (rest > 0) top.push({ name: 'Other', share: rest / total });

  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
  for (const d of days) weekdayTotals[d.weekday] += d.count;
  const bestWeekday = weekdayTotals.indexOf(Math.max(...weekdayTotals));

  return {
    login: LOGIN,
    // "owner" means the token belongs to the profile owner, so private activity is visible.
    scope: viewer.toLowerCase() === LOGIN.toLowerCase() ? 'owner' : 'public',
    accountCreated: u.createdAt.slice(0, 10),
    lastYear: { total: cal.totalContributions, ...streaks(days), bestWeekday, activeDays: days.filter((d) => d.count > 0).length },
    allTime,
    pullRequestsAuthored: u.pullRequests.totalCount,
    pullRequestsMerged: core.merged.issueCount,
    publicRepos: u.publicRepos.totalCount,
    languages: top,
    languageRepoCount: repos.length,
    days,
  };
}

// ---------------------------------------------------------------- render helpers
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const baseStyle = `text { font-family: ${FONT_SANS}; } .mono { font-family: ${FONT_MONO}; }`;

function levelsFor(days) {
  // Quartiles of non-zero days, same idea as GitHub's own calendar.
  const nz = days.map((d) => d.count).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) => nz[Math.min(nz.length - 1, Math.floor(p * nz.length))] ?? 1;
  const cuts = [q(0.25), q(0.5), q(0.75)];
  return (c) => (c <= 0 ? 0 : c <= cuts[0] ? 1 : c <= cuts[1] ? 2 : c <= cuts[2] ? 3 : 4);
}

// ---------------------------------------------------------------- 3D chart
function chart3d(m, t) {
  const W = 1200;
  const H = 780;
  const s = 17;
  const ox = 236;
  const oy = 214;
  const maxH = 92;
  const days = m.days;
  const max = Math.max(1, ...days.map((d) => d.count));
  const level = levelsFor(days);

  // Lay days out as (week, weekday) cells.
  const cells = [];
  let week = 0;
  days.forEach((d, idx) => {
    if (idx > 0 && d.weekday === 0) week++;
    cells.push({ ...d, i: week, j: d.weekday });
  });
  cells.sort((a, b) => a.i + a.j - (b.i + b.j) || a.i - b.i);

  const blocks = cells
    .map((c) => {
      const { x, y } = isoPoint(c.i, c.j, s, ox, oy);
      const lvl = level(c.count);
      const h = c.count > 0 ? 5 + (maxH - 5) * Math.sqrt(c.count / max) : 0;
      const top = t.levels[lvl];
      const shape = isoBlock({ x, y, s, h, top, left: shade(top, -0.25), right: shade(top, -0.42), gap: 0.14 });
      const label = `${c.date}: ${c.count} contribution${c.count === 1 ? '' : 's'}`;
      return c.count > 0
        ? `<g class="w w${c.i}"><title>${label}</title>${shape}</g>`
        : `<g><title>${label}</title>${shape}</g>`;
    })
    .join('\n');

  // Month labels along the front (Saturday) edge.
  const firstWeekOfMonth = new Map();
  for (const c of cells) {
    const mo = Number(c.date.slice(5, 7)) - 1;
    const key = c.date.slice(0, 7);
    if (Number(c.date.slice(8, 10)) <= 7 && !firstWeekOfMonth.has(key)) firstWeekOfMonth.set(key, { i: c.i, mo });
  }
  const months = [...firstWeekOfMonth.values()]
    .map(({ i, mo }) => {
      const p = isoPoint(i + 0.5, 7.9, s, ox, oy);
      return `<text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" class="mono" font-size="13" fill="${t.faint}" text-anchor="middle">${MONTHS[mo]}</text>`;
    })
    .join('');

  const legend = t.levels
    .map((c, k) => `<rect x="${102 + k * 22}" y="704" width="16" height="16" rx="3" fill="${c}"/>`)
    .join('');

  const lastDate = days.at(-1)?.date ?? '';
  const rightX = W - 56;
  const stat = (y, value, label) =>
    `<text x="${rightX}" y="${y}" text-anchor="end" font-size="34" font-weight="700" fill="${t.text}" letter-spacing="-0.5">${value}</text>
<text x="${rightX}" y="${y + 24}" text-anchor="end" class="mono" font-size="14" fill="${t.muted}">${esc(label)}</text>`;

  const style = `${baseStyle}
.w { animation: rise 0.9s cubic-bezier(.2,.8,.2,1) backwards; }
${Array.from({ length: 54 }, (_, k) => `.w${k} { animation-delay: ${(k * 0.035).toFixed(3)}s; }`).join('\n')}
@keyframes rise { from { transform: translateY(22px); } to { transform: translateY(0); } }`;

  const body = `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="22" fill="${t.surface}" stroke="${t.border}"/>
<text x="48" y="64" class="mono" font-size="15" fill="${t.faint}" letter-spacing="1">CONTRIBUTION ACTIVITY · LAST 12 MONTHS</text>
<text x="46" y="104" font-size="30" font-weight="700" fill="${t.text}" letter-spacing="-0.6">One block per day, height by volume</text>
${blocks}
${months}
<g>
${stat(98, fmt(m.lastYear.total), 'contributions in the last year')}
${stat(176, `${m.lastYear.current}<tspan font-size="18" fill="${t.muted}" font-weight="500"> d</tspan>`, 'current streak')}
${stat(254, `${m.lastYear.longest}<tspan font-size="18" fill="${t.muted}" font-weight="500"> d</tspan>`, 'longest streak')}
${stat(332, fmt(m.lastYear.activeDays), 'active days')}
</g>
<text x="48" y="717" class="mono" font-size="13" fill="${t.muted}">Less</text>${legend}<text x="${102 + 5 * 22 + 4}" y="717" class="mono" font-size="13" fill="${t.muted}">More</text>
<text x="48" y="748" class="mono" font-size="12" fill="${t.faint}">Source: GitHub GraphQL API · contribution calendar · through ${esc(lastDate)}</text>`;

  return svgDoc({
    width: W,
    height: H,
    title: `${m.login} — 3D contribution chart`,
    desc: `Isometric chart of daily GitHub contributions for the last 12 months: ${m.lastYear.total} contributions, longest streak ${m.lastYear.longest} days.`,
    style,
    body,
  });
}

// ---------------------------------------------------------------- stats card
function statsCard(m, t) {
  const W = 1200;
  const H = 270;
  const tiles = [
    { v: fmt(m.allTime.contributions), l: 'contributions', s: `since ${m.accountCreated.slice(0, 7)}` },
    { v: fmt(m.allTime.commits), l: 'commits', s: 'counted contributions' },
    { v: fmt(m.pullRequestsAuthored), l: 'pull requests', s: `${fmt(m.pullRequestsMerged)} merged` },
    { v: fmt(m.publicRepos), l: 'public repos', s: 'owned, non-fork' },
    { v: `${m.lastYear.longest}d`, l: 'longest streak', s: `best day: ${WEEKDAYS[m.lastYear.bestWeekday]}` },
  ];
  const tw = (W - 96 - 4 * 16) / 5;
  const tileSvg = tiles
    .map((x, k) => {
      const tx = 48 + k * (tw + 16);
      return `<g transform="translate(${tx.toFixed(1)} 72)">
  <rect width="${tw.toFixed(1)}" height="116" rx="14" fill="${t.surface2}" stroke="${t.border}"/>
  <text x="20" y="54" font-size="38" font-weight="700" fill="${k === 0 ? t.accent : t.text}" letter-spacing="-1">${esc(x.v)}</text>
  <text x="20" y="80" class="mono" font-size="15" fill="${t.text}">${esc(x.l)}</text>
  <text x="20" y="101" class="mono" font-size="13" fill="${t.faint}">${esc(x.s)}</text>
</g>`;
    })
    .join('\n');
  const scopeNote =
    m.scope === 'owner'
      ? 'Includes private activity visible to the profile owner.'
      : 'Public data only; private activity appears in counts when enabled on the profile.';
  const body = `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="22" fill="${t.surface}" stroke="${t.border}"/>
<text x="48" y="48" class="mono" font-size="15" fill="${t.faint}" letter-spacing="1">GITHUB METRICS</text>
${tileSvg}
<text x="48" y="220" class="mono" font-size="13" fill="${t.faint}">Commits are one kind of contribution; contributions also count pull requests, issues, reviews and new repos.</text>
<text x="48" y="242" class="mono" font-size="13" fill="${t.faint}">${esc(scopeNote)} Source: GitHub GraphQL API.</text>`;
  return svgDoc({
    width: W,
    height: H,
    title: `${m.login} — GitHub metrics`,
    desc: tiles.map((x) => `${x.v} ${x.l}`).join(', '),
    style: baseStyle,
    body,
  });
}

// ---------------------------------------------------------------- languages card
function languagesCard(m, t) {
  const W = 1200;
  const H = 230;
  const ramp = [t.accent, shade(t.accent, t.name === 'dark' ? -0.3 : 0.3), shade(t.accent, t.name === 'dark' ? -0.55 : 0.55), t.muted, t.faint, t.border, t.grid];
  const barW = W - 96;
  let x = 48;
  const segs = m.languages
    .map((l, k) => {
      const w = Math.max(2, l.share * barW);
      const seg = `<rect x="${x.toFixed(1)}" y="84" width="${w.toFixed(1)}" height="14" fill="${ramp[k] ?? t.grid}"/>`;
      x += w;
      return seg;
    })
    .join('');
  const cols = 4;
  const colW = barW / cols;
  const legend = m.languages
    .map((l, k) => {
      const lx = 48 + (k % cols) * colW;
      const ly = 140 + Math.floor(k / cols) * 34;
      return `<rect x="${lx}" y="${ly - 12}" width="12" height="12" rx="3" fill="${ramp[k] ?? t.grid}"/>
<text x="${lx + 22}" y="${ly}" font-size="17" fill="${t.text}">${esc(l.name)} <tspan class="mono" font-size="15" fill="${t.muted}">${(l.share * 100).toFixed(1)}%</tspan></text>`;
    })
    .join('\n');
  const body = `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="22" fill="${t.surface}" stroke="${t.border}"/>
<text x="48" y="54" class="mono" font-size="15" fill="${t.faint}" letter-spacing="1">LANGUAGES · BY CODE SIZE · ${m.languageRepoCount} REPOSITORIES OWNED OR CONTRIBUTED TO</text>
<clipPath id="bar"><rect x="48" y="84" width="${barW}" height="14" rx="7"/></clipPath>
<g clip-path="url(#bar)">${segs}</g>
${legend}`;
  return svgDoc({
    width: W,
    height: H,
    title: `${m.login} — languages`,
    desc: m.languages.map((l) => `${l.name} ${(l.share * 100).toFixed(1)}%`).join(', '),
    style: baseStyle,
    body,
  });
}

// ---------------------------------------------------------------- run
async function main() {
  let metrics;
  if (OFFLINE) {
    metrics = JSON.parse(readFileSync(DATA_FILE, 'utf8'));
  } else {
    const token = process.env.METRICS_TOKEN || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
    if (!token) throw new Error('Set METRICS_TOKEN, GITHUB_TOKEN or GH_TOKEN (or use --offline).');
    metrics = await fetchMetrics(token);
  }
  mkdirSync(OUT_DIR, { recursive: true });

  // Output is deterministic (no timestamps), so unchanged data produces no git diff.
  writeFileSync(DATA_FILE, `${JSON.stringify(metrics, null, 2)}\n`);
  for (const t of Object.values(THEMES)) {
    writeFileSync(join(OUT_DIR, `contributions-3d-${t.name}.svg`), chart3d(metrics, t));
    writeFileSync(join(OUT_DIR, `stats-${t.name}.svg`), statsCard(metrics, t));
    writeFileSync(join(OUT_DIR, `languages-${t.name}.svg`), languagesCard(metrics, t));
  }
  console.log(
    `rendered: ${metrics.lastYear.total} contributions (last year), ${metrics.allTime.commits} commits, scope=${metrics.scope}`,
  );
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
