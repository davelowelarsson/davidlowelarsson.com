// `npm run schedule`: what was published since the last run, and what is next.
//
// The report is read from origin/main, because only what is merged publishes.
// Posts that are ready in this checkout alone are listed separately. "Published"
// means the date has passed; the next production deploy puts the Post online.
//
// Each run appends newly published slugs to .schedule-log.jsonl (gitignored).
// `--no-log` reads that log without writing to it, and so does an offline run.

import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { scheduleEntry } from '../src/lib/schedule.ts';

const POSTS_ROOT = 'src/content/posts';
const LOG = '.schedule-log.jsonl';
const RECENT = 5;

const now = new Date();
const isPost = (path) => /\/index\.mdx?$/.test(path);
const slugOf = (path) => path.split('/').at(-2);
const byDate = (a, b) => a.date.localeCompare(b.date);
const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: 'pipe', timeout: 15_000 });

let fetched = true;
try {
  git('fetch', '--quiet', 'origin', '+refs/heads/main:refs/remotes/origin/main');
} catch {
  fetched = false;
  console.log('(could not fetch: showing the last fetched origin/main, not logging this run)\n');
}

function postsOnMain() {
  let commit;
  try {
    commit = git('rev-parse', '--verify', '--quiet', 'refs/remotes/origin/main').trim();
  } catch {
    console.error('Cannot read origin/main. Run `git fetch origin` and try again.');
    process.exit(1);
  }
  return git('ls-tree', '-r', '-z', '--name-only', commit, '--', POSTS_ROOT)
    .split('\0')
    .filter(isPost)
    .map((path) => scheduleEntry(slugOf(path), git('show', `${commit}:${path}`), now))
    .filter(Boolean);
}

const main = postsOnMain();
const published = main.filter((post) => post.live).sort((a, b) => byDate(b, a));
const scheduled = main.filter((post) => !post.live).sort(byDate);

const onMain = new Map(main.map((post) => [post.slug, post]));
const localOnly = [];
const unreadable = [];
for (const file of readdirSync(POSTS_ROOT, { recursive: true }).filter(isPost)) {
  const path = join(POSTS_ROOT, file);
  try {
    const post = scheduleEntry(slugOf(file), readFileSync(path, 'utf8'), now);
    const merged = onMain.get(slugOf(file));
    if (post && (post.date !== merged?.date || post.live !== merged.live)) localOnly.push(post);
  } catch {
    unreadable.push(path);
  }
}
localOnly.sort(byDate);

const runs = existsSync(LOG)
  ? readFileSync(LOG, 'utf8')
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line))
  : [];
const seen = new Set(runs.flatMap((run) => run.published));
const unseen = published.filter((post) => !seen.has(post.slug));
const isNew = (post) => runs.length > 0 && unseen.includes(post);

const line = (post) => `${post.date}  ${post.category.padEnd(10)}  ${post.title}`;

const lastRun = runs.at(-1)?.at.slice(0, 10);
console.log(`Recently published (${lastRun ? `last run ${lastRun}` : 'first run'})`);
for (const [index, post] of published.entries()) {
  if (index < RECENT || isNew(post)) console.log(`  ${isNew(post) ? 'NEW' : '   '}  ${line(post)}`);
}

console.log('\nScheduled');
if (scheduled.length === 0) console.log('       nothing');
for (const post of scheduled) console.log(`       ${line(post)}`);

if (localOnly.length + unreadable.length > 0) {
  console.log('\nNot on origin/main (this checkout only, or scheduled differently there)');
  for (const post of localOnly) console.log(`       ${line(post)}`);
  for (const path of unreadable) console.log(`       unreadable frontmatter: ${path}`);
}

if (fetched && !process.argv.includes('--no-log')) {
  const entry = { at: now.toISOString(), published: unseen.map((post) => post.slug) };
  appendFileSync(LOG, `${JSON.stringify(entry)}\n`);
}
