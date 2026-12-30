import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// The rules in .vale/styles/David are regular expressions, so what they must
// leave alone matters as much as what they catch. Vale is a separate binary
// (`brew install vale`). Without it these are skipped, except in CI, which
// installs it.
const hasVale = Boolean(process.env.CI) || spawnSync('vale', ['--version']).status === 0;
const POST = 'src/content/posts/2027/a-post/index.md';

describe.skipIf(!hasVale)('prose check', () => {
  let repo: string;
  const write = (path: string, text: string) => {
    mkdirSync(join(repo, path, '..'), { recursive: true });
    writeFileSync(join(repo, path), text);
  };

  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'prose-'));
    for (const path of ['.vale.ini', '.vale', '.githooks']) {
      cpSync(path, join(repo, path), { recursive: true });
    }
  });
  afterEach(() => rmSync(repo, { recursive: true, force: true }));

  function rulesHit(text: string, path = POST): string[] {
    write(path, text);
    const { stdout } = spawnSync('vale', ['--output=JSON', path], { cwd: repo, encoding: 'utf8' });
    const alerts = Object.values(JSON.parse(stdout) as Record<string, { Check: string }[]>).flat();
    return alerts.map(({ Check }) => Check.replace('David.', ''));
  }

  it.each([
    ['EmDash', 'It works — mostly.'],
    ['Semicolon', 'The execution was flawless; the evidence was broken.'],
    ['Semicolon', 'I tested HTTP; it broke.'],
    ['ColonHeading', '## The first version: automation without autonomy'],
    ['Antithesis', "What makes it wild isn't just that it fell. It's the size."],
    ['Antithesis', 'It is not vanity. It is communication.'],
    ['Antithesis', 'It was not vanity, but communication.'],
    ['Veto', 'Arguably the best option.'],
  ])('%s catches: %s', (rule, text) => {
    expect(rulesHit(text)).toEqual([rule]);
  });

  it.each([
    'So I needed to change my approach...',
    "I'm not sure how to go about this, but we'll see 😁",
    '## TL;DR',
    '## Why not use the cloud?',
    'It was not ready, so we waited.',
    'The build is not ready. They are still running the tests.',
    'Research & development, or R&amp;D for short.',
    'It started 3 ms – 5 ms after the first one.',
    'Run it with `a; b — c` and it works.',
    '```sh\nfoo; bar — baz\n```',
  ])("leaves David's own style, numbers and code alone: %s", (text) => {
    expect(rulesHit(text)).toEqual([]);
  });

  it('checks Posts, not docs or fixtures', () => {
    expect(rulesHit('One — two.', 'README.md')).toEqual([]);
    expect(rulesHit('One — two.', 'src/content/posts/2026/kitchen-sink/index.md')).toEqual([]);
    expect(rulesHit('One — two.', 'src/content/posts/2026/kitchen-sinks/index.md')).toEqual([
      'EmDash',
    ]);
  });

  describe('pre-commit hook', () => {
    const git = (...args: string[]) => execFileSync('git', args, { cwd: repo });
    const hook = () => spawnSync('sh', ['.githooks/pre-commit'], { cwd: repo, encoding: 'utf8' });

    beforeEach(() => {
      git('init', '-q');
      write('package.json', '{ "scripts": { "media:check": "true" } }');
    });

    it('judges the text being committed, not the copy on disk', () => {
      write(POST, 'One — two.');
      git('add', POST);
      write(POST, 'One, two.');
      expect(hook().status).not.toBe(0);

      git('add', POST);
      write(POST, 'One — two.');
      expect(hook().status).toBe(0);
    });

    it('blocks new errors, not the ones an old Post already had', () => {
      write(POST, 'Old — text.');
      git('add', '.');
      git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'old');
      write(POST, 'Old — text.\n\nA fixed date.');
      git('add', POST);
      expect(hook().status).toBe(0);

      write(POST, 'Old — text.\n\nNew — text.');
      git('add', POST);
      expect(hook().status).not.toBe(0);
    });

    it('handles Swedish letters in a slug', () => {
      const post = 'src/content/posts/2027/första-versionen/index.md';
      write(post, 'One, two.');
      git('add', post);
      expect(hook().status).toBe(0);
    });

    it('lets a warning through and leaves other commits alone', () => {
      write(POST, 'It was flawless; it was broken.');
      git('add', POST);
      const warned = hook();
      expect(warned.status).toBe(0);
      expect(warned.stdout).toContain('Semicolon');

      git('rm', '-q', '--cached', POST);
      write('README.md', 'One — two.');
      git('add', 'README.md');
      expect(hook()).toMatchObject({ status: 0, stdout: '' });
    });
  });
});
