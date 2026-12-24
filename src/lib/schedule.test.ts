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

/** Commit everything and push it to the remote's main, as if the PR had merged. */
function merge() {
  git('add', '.');
  git('-c', 'commit.gpgsign=false', 'commit', '-qm', 'posts');
  git('push', '-q', join(repo, 'remote.git'), 'HEAD:refs/heads/main');
}

function run(...args: string[]): string {
  return execFileSync(
    process.execPath,
    ['--experimental-strip-types', '--no-warnings', SCRIPT, ...args],
    { cwd: repo, encoding: 'utf8', stdio: 'pipe' },
  );
}

function schedule(...args: string[]) {
  const [published = '', rest = ''] = run(...args).split(/^Scheduled/m);
  const [scheduled = '', localOnly = ''] = rest.split(/^Not on origin\/main/m);
  return { published, scheduled, localOnly };
}

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'schedule-'));
  git('init', '-q');
  git('init', '-q', '--bare', 'remote.git');
  git('remote', 'add', 'origin', join(repo, 'remote.git'));
  writeFileSync(join(repo, '.gitignore'), 'remote.git\n.schedule-log.jsonl\n');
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

  it('lists what is ready only in this checkout apart from the real schedule', () => {
    writePost('unmerged', 'title: Unmerged\npubDate: 2999-03-01\nliveFrom: 2999-03-01');
    writePost('missed', 'title: Missed\npubDate: 2021-01-01\nliveFrom: 2021-01-01');
    writePost('wip', 'title: Unfinished\npubDate: 2999-04-01\nliveFrom: 2999-04-01');
    writePost('sooner', 'title: Sooner\npubDate: 2999-01-01\nliveFrom: "2999-01-01T22:00"');

    const { published, scheduled, localOnly } = schedule();

    expect(published).not.toContain('Missed');
    expect(scheduled).toContain('2999-01-01T09:00');
    expect(scheduled).not.toMatch(/Unmerged|Missed|Unfinished/);
    expect(localOnly).toMatch(/Missed[\s\S]*Sooner[\s\S]*Unmerged[\s\S]*Unfinished/);
    expect(localOnly).toContain('2999-01-01T22:00');
    expect(localOnly).not.toContain('Later');
  });

  it('reports what main says when the checkout is behind it', () => {
    rmSync(join(repo, 'src/content/posts/2026/later'), { recursive: true });
    writePost('old', 'title: "Old: one"\npubDate: 2020-01-01\ndraft: true');

    const { published, scheduled } = schedule();

    expect(published).toContain('Old: one');
    expect(scheduled).toContain('Later');
  });

  it('still reports when a local file is half-written, and names the file', () => {
    writePost('broken', 'draft: true');

    const { published, localOnly } = schedule();

    expect(published).toContain('Old: one');
    expect(localOnly).toContain('broken/index.md');
  });

  it('fails instead of showing an empty schedule when origin/main is missing', () => {
    git('update-ref', '-d', 'refs/remotes/origin/main');
    git('remote', 'set-url', 'origin', join(repo, 'gone.git'));

    expect(() => run()).toThrow(/git fetch origin/);
    expect(existsSync(join(repo, '.schedule-log.jsonl'))).toBe(false);
  });

  it('does not log an offline run, because the cached main may be out of date', () => {
    schedule();
    writePost('fresh', 'title: Fresh\npubDate: 2021-01-01');
    merge();
    git('fetch', '-q', 'origin');
    git('remote', 'set-url', 'origin', join(repo, 'gone.git'));

    expect(schedule().published).toMatch(/NEW.*Fresh/);
    expect(schedule().published).toMatch(/NEW.*Fresh/);
  });

  it('finds a Post whose folder name is not ASCII', () => {
    writePost('vår', 'title: Spring\npubDate: 2021-01-01');
    merge();

    expect(schedule().published).toContain('Spring');
  });

  it('notices a removed liveFrom even when the date shown stays the same', () => {
    writePost('later', 'title: Later\npubDate: 2999-02-01');

    expect(schedule().localOnly).toContain('Later');
  });
});
