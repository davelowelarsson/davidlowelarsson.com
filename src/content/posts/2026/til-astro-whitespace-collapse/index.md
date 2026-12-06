---
title: "Astro eats the space at inline tag boundaries"
description: A newline between prose and an inline <a> rendered as no space at all — "I writeessays". Unlike HTML, which collapses it to one space.
pubDate: 2026-12-22
liveFrom: 2026-12-22
category: til
draft: false
tags: ["astro", "gotcha"]
---

While polishing the landing page copy, the rendered page said "I writeessays" and "quick
notescaptured". The source looked fine:

```astro
I write
<a href="/category/essay/">essays</a>
```

In plain HTML that newline collapses to a single space. With Astro's default JSX-style whitespace
handling, it can instead disappear at the boundary between text and an inline element, in either
direction (`text\n<a>` and `</a>\ntext` both lose the space). I reproduced both cases with
Astro 7.2.9.

The fix is structural, not cosmetic: keep every inline link fully mid-line, with its
neighboring words on the same line, and only break lines between plain words. We also added an
e2e test that asserts the *rendered* text has its spaces, so a future copy edit can't quietly
reintroduce the bug.

Credit where due: an external review of the copy caught it before I did.

**What I learned:** I'll check the rendered text when I change copy around inline links, rather
than assuming the spaces I see in the source will make it to the page.
