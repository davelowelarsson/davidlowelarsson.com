---
name: draft-post
description: Writing sessions for posts on davidlowelarsson.com in David's own voice — new drafts (interview-first), voice-checking existing drafts, and iterating on prose or structure. Use whenever drafting, editing, reviewing, or discussing post content, or when David invokes /draft-post with an idea, a path, or an editing instruction.
---

# Writing sessions in David's voice

Read [VOICE.md](./VOICE.md) first — always, before touching any prose. It
defines the voice (Tier 1 canon), the living corpus (Tier 2), genre budgets,
and the anti-pattern list. Where anything conflicts, VOICE.md wins.

**Authorship rule.** David is the author. This skill produces drafts,
flag lists, and revisions for him to shape — it never publishes, never flips
`draft: false`, never sets or changes `liveFrom`, and never decides what gets
written. Ideas for new posts go to the content roadmap issue as a title, not
as drafted content.

## Mode: new draft — interview first

A draft can only sound like David if it's built from material only he has.
Before writing a word, interview him (one round, 4–6 questions, skip any he's
already answered):

1. **The moment.** What concrete thing happened that starts this post? (A
   date, a person, a broken thing, a conversation — the canon never opens on
   a topic.) What was David's unfiltered reaction to it?
2. **The one thought.** What's the single thing you want a reader to get?
   (One — the canon posts carry exactly one.)
3. **The real details.** Which names, repos, numbers, links, dates belong in
   it? Which exact phrases did David use for the thing at the time or while
   telling the story? (No placeholders — if there's no real detail, ask
   again.)
4. **The cost.** What didn't work, what does it not solve, what are you
   unsure about? (Canon closes hedged; experiments admit limitations.)
5. **Category & language.** essay / til / experiment (or a `snippet` TIL)?
   English or Swedish? (Swedish personal stories are a live genre.)
6. **TL;DR?** Wanted for this one? (Case-by-case, per VOICE.md conventions.)
7. **Images & anything to fit around?** What photos/diagrams exist or could
   exist? A video, an existing series? Where nothing exists yet, the draft
   carries placeholder slots with a suggested concept and alt text.

Then draft **once**, at the genre budget from VOICE.md — including image
placeholder slots (concept + alt text) and, when the post leans on external
docs, a closing `## Links` section — into a new bundle:
`src/content/posts/<year>/<slug>/index.md` with frontmatter
(`title`, `description`, `pubDate`, `category`, `draft: true`, `tags`).
Always `draft: true`. Before handing it over, run `npm run prose -- <path>` and
check mode (below) on your own draft and fix what they flag. Then run a traceability pass: preserve
David's supplied phrases, reactions, asides, and working vocabulary where
they fit; do not translate them all into cleaner professional abstractions.
Never invent texture to satisfy this pass. Do not deliver prose that fails
the canon.

## Mode: check — voice-lint, never rewrite

`/draft-post check <path>` (or any ask to review a draft's voice). Run
`npm run prose -- <path>` and put its findings in the list, then read the file,
measure it against all of VOICE.md, and return a **flag list** — do not edit
the file:

```
## Voice check: <path> (<words> words, budget <budget>)

| # | Line(s) | Flag | Rule | Suggestion |
|---|---------|------|------|------------|
| 1 | 12      | "It is not vanity. It is communication." | anti-pattern 1 (antithesis) | state it flat: "For me this is communication ..." |
```

Order flags most-damaging first (length and structure before phrasing). End
with the 2–3 cuts that buy the most. Count densities where the rule is a
density (antithesis, punch paragraphs, emoji). Never flag David's own texture
(typos, "So" openers, "...", hedges) — that IS the voice; see VOICE.md.

## Mode: iterate

Any other instruction — "third paragraph, lean into X", "make it fit this
image", "shorter close" — is an edit session inside the loaded voice. Make
the requested change, keep everything else untouched (especially David's own
texture), and mention if the change pushes the post against a VOICE.md rule
rather than silently complying or silently refusing. Then run
`npm run prose -- <path>`.

## Mode: learn — from what David changed

Run it when David has edited or reworked a draft, at the latest when the Post is
ready to merge.

1. Compare the version David was last shown with his rewrite:
   `git diff --word-diff <that-commit> -- <path>`. If agent edits are mixed in,
   use only what he wrote or asked for, and ask when unsure. After a squash
   merge, `gh pr view <n> --json commits` still lists the commits.
2. Leave out facts, links and dates. Look for a kind of change he made more than
   once, here or in earlier Posts.
3. Propose at most three rules, each with a before and after from the diff and
   where it belongs: a pattern a regular expression can find goes in
   `.vale/styles/David`, everything else in VOICE.md under "David-confirmed
   current register".
4. Add only what David approves. A new Vale rule gets a case in
   `src/lib/prose-rules.test.ts` and has to stay quiet on the Tier 1 canon.
   Also propose removing a rule he keeps overruling.

No pattern is a fine result. Say so and add nothing.

## Canon maintenance

- Tier 1 changes only on David's explicit "promote `<slug>` to the canon" —
  then add the file path to VOICE.md's list in the same session.
- Tier 2 is automatic (all published non-draft posts); nothing to maintain.
- If a Tier 1 path no longer exists (post renamed/moved), warn David and fix
  the list before drafting anything.
