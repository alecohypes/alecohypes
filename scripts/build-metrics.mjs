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
import { THEMES } from './lib/theme.mjs';
import { chart3d, statsCard, languagesCard } from './lib/render-metrics.mjs';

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
