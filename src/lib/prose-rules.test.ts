import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

// The rules in .vale/styles/David are regular expressions, so what they must
// leave alone matters as much as what they catch. Vale is a separate binary
// (`brew install vale`) that CI does not have.
const hasVale = spawnSync('vale', ['--version']).status === 0;

function rulesHit(text: string): string[] {
  const { stdout } = spawnSync('vale', ['--output=JSON', '--ext=.md'], {
    input: text,
    encoding: 'utf8',
  });
  const alerts = Object.values(JSON.parse(stdout) as Record<string, { Check: string }[]>).flat();
  return alerts.map(({ Check }) => Check.replace('David.', ''));
}

describe.skipIf(!hasVale)('prose rules', () => {
  it.each([
    ['EmDash', 'It works — mostly.'],
    ['Semicolon', 'The execution was flawless; the evidence was broken.'],
    ['ColonHeading', '## The first version: automation without autonomy'],
    ['Antithesis', "What makes it wild isn't just that it fell. It's the size."],
    ['Antithesis', 'It is not vanity. It is communication.'],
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
    'Run it with `a; b — c` and it works.',
    '```sh\nfoo; bar — baz\n```',
  ])("leaves David's own style and code alone: %s", (text) => {
    expect(rulesHit(text)).toEqual([]);
  });
});
