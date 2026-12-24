// `npm run schedule`: what was published since the last run, and what is next.
//
// A Post only counts as published or scheduled once origin/main (as of the last
// fetch) says so; one that is ready only in this checkout is flagged instead.
// Each run appends newly published slugs to .schedule-log.jsonl (gitignored).
// `--no-log` reads that log without writing to it.

import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { scheduleEntry } from '../src/lib/schedule.ts';

const POSTS_ROOT = 'src/content/posts';
const LOG = '.schedule-log.jsonl';
const RECENT = 5;

function sourceOnMain(path) {
  try {
    return execFileSync('git', ['show', `origin/main:./${path}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return undefined;
  }
}

const now = new Date();
const published = [];
const scheduled = [];
for (const file of readdirSync(POSTS_ROOT, { recursive: true })) {
  if (!/\/index\.mdx?$/.test(file)) continue;
  const path = join(POSTS_ROOT, file);
  const slug = file.split('/').at(-2);
  const local = scheduleEntry(slug, readFileSync(path, 'utf8'), now);
  if (!local) continue;
  const mainSource = sourceOnMain(path);
  const main = mainSource && scheduleEntry(slug, mainSource, now);
  if (main?.live) published.push(main);
  else scheduled.push({ ...local, merged: main?.date === local.date });
}
published.sort((a, b) => b.date.localeCompare(a.date));
scheduled.sort((a, b) => a.date.localeCompare(b.date));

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
for (const post of scheduled) {
  console.log(`       ${line(post)}${post.merged ? '' : '  (!) not on origin/main'}`);
}

if (!process.argv.includes('--no-log')) {
  const entry = { at: now.toISOString(), published: unseen.map((post) => post.slug) };
  appendFileSync(LOG, `${JSON.stringify(entry)}\n`);
}
