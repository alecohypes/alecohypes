// Validates generated assets and the README before they are committed.
//  - every SVG is well-formed XML, has <title>, has no NaN/undefined and stays small
//  - every local file referenced by README.md exists
//  - external links in README.md use https
//  - no token-like strings are present in tracked text files
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { XMLValidator } from 'fast-xml-parser';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const fail = (msg) => errors.push(msg);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (['node_modules', '.git', '.preview'].includes(name)) return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(ROOT);
const rel = (p) => relative(ROOT, p).replace(/\\/g, '/');

// SVG checks
const svgs = files.filter((f) => f.endsWith('.svg'));
if (svgs.length === 0) fail('no SVG assets found');
for (const f of svgs) {
  const src = readFileSync(f, 'utf8');
  const res = XMLValidator.validate(src);
  if (res !== true) fail(`${rel(f)}: invalid XML — ${res.err.msg} (line ${res.err.line})`);
  if (!/<svg[\s>]/.test(src)) fail(`${rel(f)}: missing <svg> root`);
  if (!/<title[\s>]/.test(src)) fail(`${rel(f)}: missing <title> for accessibility`);
  if (/NaN|undefined|Infinity/.test(src)) fail(`${rel(f)}: contains NaN/undefined/Infinity`);
  if (/<script|javascript:|on\w+="/i.test(src)) fail(`${rel(f)}: scripts are not allowed in README SVGs`);
  if (statSync(f).size > 400_000) fail(`${rel(f)}: larger than 400 KB`);
}

// README references
const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
const refs = [...readme.matchAll(/(?:src|srcset|href)="([^"]+)"|\]\(([^)]+)\)/g)].map((m) => m[1] || m[2]);
for (const ref of refs) {
  if (/^mailto:/.test(ref) || ref.startsWith('#')) continue;
  if (/^http:\/\//.test(ref)) fail(`README: insecure link ${ref}`);
  if (/^https?:\/\//.test(ref)) continue;
  const local = join(ROOT, ref.split('#')[0]);
  if (!existsSync(local)) fail(`README: missing local file ${ref}`);
}

// Secret scanning (lightweight; GitHub push protection is the second line of defence)
const SECRET = /(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;
for (const f of files.filter((p) => /\.(md|mjs|js|json|yml|yaml|svg|txt)$/.test(p))) {
  if (SECRET.test(readFileSync(f, 'utf8'))) fail(`${rel(f)}: looks like it contains a credential`);
}

// Metrics data sanity
const metricsFile = join(ROOT, 'assets/contributions/metrics.json');
if (existsSync(metricsFile)) {
  const m = JSON.parse(readFileSync(metricsFile, 'utf8'));
  if (!Array.isArray(m.days) || m.days.length < 300) fail('metrics.json: contribution calendar looks incomplete');
  if (m.allTime.commits > m.allTime.contributions && m.scope === 'public') fail('metrics.json: commits exceed contributions');
} else {
  fail('metrics.json is missing — run npm run build:metrics');
}

if (errors.length) {
  console.error(`Validation failed (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`OK — ${svgs.length} SVGs, ${refs.length} README references checked`);
