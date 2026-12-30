## Setup

- Work on a branch from a freshly fetched `origin/main`, in a worktree if the
  main checkout has uncommitted work.
- If a check fails in a way your change can't explain, run
  `npm ls --depth=0` first. If it reports `invalid` or `missing`, run `npm ci`.
- If e2e says `Executable doesn't exist`, run `npx playwright install chromium`.
- Versions live in `package.json` and `.node-version`. Read them there, and
  don't repeat them in docs.
- Avoid `overrides` in `package.json`: they are the last resort for a
  vulnerable transitive dependency. First update the parent, then try a
  lockfile-only update, then check whether the vulnerable code runs here at all
  and whether upstream has a fix on the way. If nothing else works, ask David,
  scope the override to one parent, and note when it can be deleted. Delete it
  once the tree resolves safely without it.
- Dev server: `npx astro dev --background`, then `npx astro dev stop`,
  `status` or `logs`.
- Check the [Astro docs](https://docs.astro.build) for the installed version
  before relying on an Astro API.

## Project working agreement

- **Code changes**: TDD, always red before green. Pure logic lives in `src/lib/`
  (Vitest); components with behavior get Container API tests (`*.test.ts` next
  to the `.astro` file). `npm run verify` must pass before any commit.
- **Post-only changes** (text, frontmatter and images inside a Post's bundle):
  no TDD and no local e2e; CI runs e2e on the PR. Before committing, run
  `npm run lint && npm run typecheck && npm test`. Fixtures count as code.
- **Docs-only changes**: check the claims against the repo; no test run needed.
- **Domain language**: `CONTEXT.md` is the glossary (Post, Category, Draft,
  Preview Deployment). Use its terms in code and copy. Decisions with real
  trade-offs go to `docs/adr/`.
- **Field guide**: every PR that introduces an Astro concept appends 3–6 lines
  to `docs/astro-field-guide.md` (concept, why this shape, doc link). This is
  part of the definition of done — David is learning Astro from this ledger.
- **Portability**: all Cloudflare coupling stays in `wrangler.jsonc` + the
  deploy jobs of `.github/workflows/ci.yml`. Never leak host specifics into
  `src/`.
- **Drafts**: `SHOW_DRAFTS` (build-time, `astro:env/server`) is the only draft
  switch. Preview deploys build with it `true`, production with `false`.
- **Scheduling**: a Post publishes itself when it is on `main` with
  `draft: false` and its `liveFrom` has passed; the next production deploy (at
  least daily) puts it online. Without `liveFrom` it goes live on merge. Post
  frontmatter on `main` is the schedule; the roadmap issue is only the plan. To
  see what is out and what is next, run `npm run schedule -- --no-log`. Leave out `--no-log` only when
  David asks: a logged run resets his "NEW" marks. It goes by date; to confirm
  a Post is online, check that production serves the article, not the Teaser.
- **Post-push checks**: use judgment. Monitor GitHub Actions jobs/workflows when
  the change's risk or scope makes remote CI meaningful, or the task asks for
  it; a routine prose/docs edit does not require monitoring after appropriate
  local validation. Do not wait for, poll, or inspect the Cloudflare Preview
  Deployment unless the task concerns deployment behavior, or David asks for
  the URL or a deployed visual check.
- **Publishing cadence**: aim for one Post every two weeks; one a month is the
  floor. Cycles renew themselves through GitHub issues. Before proposing
  what/when to publish, read `docs/publishing-routine.md` and the open
  `content`-labelled `Content roadmap` issue. David drives all writing — never draft post content into issues unasked.
- **Voice**: applies to all work on the text of a Post, including titles,
  descriptions, captions, typo fixes and reviews, whichever agent or tool does
  it. Never draft or revise it in your own voice.
  1. Read `.claude/skills/draft-post/VOICE.md` first. For drafting, editing and
     tone, follow the `/draft-post` skill next to it.
  2. Run `npm run prose -- <post>` after every round of edits, and fix what it
     finds before David reads the text. In text David wrote himself, show him
     the finding instead of changing it. Don't bypass the pre-commit hook.
     A warning is a question, not an order: judge it against `VOICE.md`. Vale
     skips component attributes in `.mdx` (`caption`, `alt`), so read those.
  3. A clean run is not a review. Never give David an experience, opinion or
     lesson he hasn't told you about: ask him.
  4. In a cross-review of a Post, put the Vale result in the checks file and
     name `VOICE.md` in the focus.
  5. After David has edited or reworked a draft, run the skill's learn mode.
- **Obfuscation**: published content uses real names (domains, repos,
  namespaces — that's the voice) but obviously-fake values for any identifier
  that is not otherwise publicly discoverable: tunnel/account/zone IDs,
  webhook paths, tokens (e.g. `00000000-dead-beef-...`). The bar: a reader
  who goes searching must not be able to assemble puzzle pieces into an
  exploit. Applies to posts, docs, issues — everything public in this repo.
