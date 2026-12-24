import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// Runs the real command in a throwaway git repo, the way `npm run schedule` does.
const SCRIPT = resolve('scripts/schedule.mjs');
let repo: string;

function git(...args: string[]) {
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], {
    cwd: repo,
    stdio: 'pipe',
  });
}

function writePost(slug: string, frontmatter: string) {
  const folder = join(repo, 'src/content/posts/2026', slug);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'index.md'), `---\ncategory: til\n${frontmatter}\n---\n\nBody.\n`);
}

/** Commit everything and move origin/main to it, as if the PR had merged. */
function merge() {
  git('add', '.');
  git('-c', 'commit.gpgsign=false', 'commit', '-qm', 'posts');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
}

function schedule(...args: string[]): { published: string; scheduled: string } {
  const output = execFileSync(
    process.execPath,
    ['--experimental-strip-types', '--no-warnings', SCRIPT, ...args],
    { cwd: repo, encoding: 'utf8' },
  );
  const [published = '', scheduled = ''] = output.split(/^Scheduled/m);
  return { published, scheduled };
}

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'schedule-'));
  git('init', '-q');
  writePost('old', 'title: "Old: one"\npubDate: 2020-01-01');
  writePost('later', 'title: Later\npubDate: 2999-02-01\nliveFrom: 2999-02-01');
  writePost('sooner', 'title: Sooner\npubDate: 2999-01-01\nliveFrom: "2999-01-01T09:00"');
  writePost('wip', 'title: Unfinished\npubDate: 2020-01-01\ndraft: true');
  merge();
});

afterEach(() => rmSync(repo, { recursive: true, force: true }));

describe('npm run schedule', () => {
  it('separates published from scheduled, soonest first, and leaves drafts out', () => {
    const { published, scheduled } = schedule();

    expect(published).toContain('Old: one');
    expect(published).not.toContain('Later');
    expect(scheduled.indexOf('Sooner')).toBeGreaterThan(-1);
    expect(scheduled.indexOf('Later')).toBeGreaterThan(scheduled.indexOf('Sooner'));
    expect(published + scheduled).not.toContain('Unfinished');
  });

  it('marks what was published since the last run, even when it is backdated', () => {
    expect(schedule().published).not.toContain('NEW');

    writePost('fresh', 'title: Fresh\npubDate: 2019-01-01');
    merge();

    expect(schedule().published).toMatch(/NEW.*Fresh/);
    expect(schedule().published).not.toContain('NEW');
  });

  it('lists every new post, however many there are', () => {
    schedule();
    for (let i = 0; i < 8; i++) writePost(`n${i}`, `title: Fresh ${i}\npubDate: 2021-01-01`);
    merge();

    expect(schedule().published.match(/NEW/g)).toHaveLength(8);
  });

  it('leaves the log alone with --no-log, so agents do not use up the NEW marks', () => {
    schedule('--no-log');
    expect(existsSync(join(repo, '.schedule-log.jsonl'))).toBe(false);

    schedule();
    writePost('fresh', 'title: Fresh\npubDate: 2021-01-01');
    merge();

    expect(schedule('--no-log').published).toMatch(/NEW.*Fresh/);
    expect(schedule().published).toMatch(/NEW.*Fresh/);
  });

  it('flags a Post that is not on origin/main, and never calls it published', () => {
    writePost('unmerged', 'title: Unmerged\npubDate: 2999-03-01\nliveFrom: 2999-03-01');
    writePost('missed', 'title: Missed\npubDate: 2021-01-01\nliveFrom: 2021-01-01');
    // On main as a draft, scheduled only in the working tree.
    writePost('wip', 'title: Unfinished\npubDate: 2999-04-01\nliveFrom: 2999-04-01');

    const { published, scheduled } = schedule();

    expect(published).not.toContain('Missed');
    for (const title of ['Unmerged', 'Missed', 'Unfinished']) {
      expect(scheduled).toMatch(new RegExp(`${title}.*not on origin/main`));
    }
    expect(scheduled).not.toMatch(/Sooner.*not on origin\/main/);
  });
});
