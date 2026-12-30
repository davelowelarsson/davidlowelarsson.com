# 0014 — Check prose with our own few Vale rules

Date: 2026-12-30
Status: accepted

## Context

`VOICE.md` lists the patterns that make a Post read like AI wrote it, but only an
agent reading it applied them, and it missed some. Measured on the seven
hand-written canon Posts (4,800 words) and two AI drafts of one essay (1,700
words), hits per 1,000 words:

| | Canon | AI drafts |
|---|---|---|
| Five rules taken from `VOICE.md` | 0.6 | 21 |
| Slopless | 2.9 | 25 |
| vale-ai-tells | 10.8 | 41 |

A small sample, and most AI hits are em-dashes. Slop Sans, a font that
underlines stock phrases, marked nothing in the AI draft it was tried on.

## Decision

Our own rules in `.vale/styles/David`, run by Vale. The packages flag David's
hedges and lists too, and a check that nags about his own voice gets ignored.

- The pre-commit hook checks the Posts in the commit. New errors (em-dash,
  vetoed words) stop it. Warnings (semicolon, contrast set-ups, colon headings) are
  shown, because David sometimes means them.
- A Claude Code hook shows findings right after an edit.
- `npm install` turns the git hook on. A manual step was easy to miss, and a
  global `core.hooksPath` hid that it was.

## Consequences

- Vale is a separate binary (`brew install vale`). CI installs a pinned version
  to test the rules, but does not check Posts with it, so `--no-verify` and
  edits on github.com skip the check.
- Older Posts still have hits. They are shown when someone edits that Post, but
  don't stop the commit.
- A clean run says nothing about whether a story is worth reading. That takes
  the interview and David.
- A new rule has to stay quiet on the canon Posts.
