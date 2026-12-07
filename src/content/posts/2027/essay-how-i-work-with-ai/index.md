---
title: "How I work with AI"
description: "Agents help me build and check things faster, but I'm still thinking about what I learn, what I trust, and where the fun in the work goes."
pubDate: 2027-01-07
category: essay
draft: true
tags: ["ai", "software-engineering", "developer-experience", "devsecops"]
---

I'm writing this post with help from AI. I told it what I've been thinking about and got a draft back ... but it felt stiff, more like my interview answers repeated back to me than a story I wanted to share 😅. So I told it what wasn't working and we're trying again.

## TL;DR

AI helps me write and build things I might not have done otherwise. But as it takes on more work, how do I know what we make is right ... and what happens to the parts I enjoy?

<!-- Image placeholder: this essay being discussed and revised with an agent. Alt: A draft essay and notes from a conversation about how it should change. -->

I use AI here on the blog to get thoughts down that I probably wouldn't have written otherwise. I've even got a [voice guide](https://github.com/davelowelarsson/davidlowelarsson.com/blob/main/.claude/skills/draft-post/VOICE.md) and a writing skill to help it get closer to how I write. It still needs me to read it, say when it doesn't sound like me, and work through the words together ... as this post shows 😉.

I've been leaning into agentic coding too, I tried "vibe coding" a couple of years ago but was never happy with it (what's the difference you might ask ... well keep reading 😉) ... I want the agents to follow good practices and build something that can stand the test of time. With agentic coding I set the framework and the rules, and make sure we have tests, linting, LSP (the Language Server Protocol, which helps tools navigate code and report diagnostics) and the other good coding practices we have been using for ages. It doesn't just write the code and deploy the result, there is a practice, a method, a process.

Other things I have been using AI for is when I was maintaining my home lab, having a constant rubber duck made it easier to make progress. Before, I might have spent a long time reading docs before making a change, but now I can ask as I go, with some knowledge already in the code, a Markdown file or a skill.

## What do I trust?

I keep thinking about [who owns the code AI writes](/posts/essay-ai-code-ownership/). I used to look at tests as a guardrail, especially if I'd written one and let AI write the other. But if an agent writes both, and can change the tests, how do I know a passing test still checks what I wanted?

So I have several steps that help me build confidence. I usually ask for a local review before I push, then a remote agent reviews the PR, and what they find can make the solution better than what we started with. Back in May I found AI reviews were almost never helpful, but now they almost always make the code better ... I can almost count the exceptions on one hand. CI runs the tests if I haven't run them locally, and we use Trivy and other security checks because I don't want to leave an open gate for nefarious actors 😱.

We commonly have smoke tests and load tests on the way out too, checking what should work and whether the application can handle the load we expect. We usually have "PR apps", preview apps based on a pull request that stand up the whole application and its dependencies, of course a staging environment we can test before reaching production. These checks and processes make me trust the system more, but I still need to try the final solution and see if it does what I wanted ... passing tests won't help much if we've built the wrong thing.

<!-- Image placeholder: the checks around a change, from agent reviews and tests to trying the deployed application. Alt: A sketch of the checks used before and after deploying a change. -->

## Leaning more into AI .. or going back?

In his [talk about DORA and AI adoption](https://www.infoq.com/presentations/dora-ai-adoption-engineering-performance/), Nathen Harvey asks whether it's time for code reviews to go away, and suggests putting that effort into better guardrails and understanding what we're building. If a review is there to share knowledge, I can now ask an agent about the code whenever I need to. But that assumes the code is correct and never has mistakes, and I'm not sure I'm ready to make that assumption 🤔.

As an example, if a team is moving a Next.js project from the Pages Router to the App Router one route at a time, I suspect an agent might lean into the old approach because that's what most of the code shows. That's hypothetical, but the direction we want to go might not be written down yet, and I worry we could lose sight of it.

But maybe we did migrations one route at a time because a bigger change took so long? If AI lets us rebuild an application in Rust or Go, or make changes that used to take years in days or weeks, why are we still working the way we used to? I don't know when that becomes the right choice, or how much we can trust such a big change ... but I don't want to dismiss it just because the old way feels safer.

AI keeps getting better, and [researchers have found](https://arxiv.org/abs/2511.23455v1) that the price of reaching a given level of model performance has fallen. But what happens if the AI we rely on becomes too expensive after we've discarded our old ways of working? I don't know if that will happen.

## What do I get to do?

Several coworkers have talked about spending their time reviewing code. We wait for AI to write the code, AI writes the tests, wait for CI, deploy, and then verify. Before, it felt like we were doing something active and engaging ... now it can feel like "prompting", waiting and reading. So much reading 😅 ... and then we do it all over again ... prompting, waiting, reading, prompting, waiting, reading.  And we never really get to pause, to think .. because we get a "poke" by a completed task by the AI which we need to read through.

I can't remember when I last wrote code by hand, it feels like a very long time ago. We're moving away from the details and towards the application, the system and the problem we're trying to solve, which might be good ... but I feel like we're losing something along the way, some understanding and love for the code. Detailed knowledge of the system, I miss thinking things through, learning by doing, and getting that "eureka" moment when something clicks.

At the same time, I enjoy how much easier it is to get help and build something useful for other people. I don't know what my role as an engineer will look like in a few years, or if I'll need to do something entirely different, but I want the work to be fun as well as stable and fast. Maybe the parts we enjoy will change too ... we'll see.

<!-- Image placeholder: a workspace with a notebook or sketch alongside an agent session. Alt: Notes and an AI coding session open while working through an idea. -->

## Links

- [AI is an Amplifier: Scale High Performance, Not Dysfunction](https://www.infoq.com/presentations/dora-ai-adoption-engineering-performance/)
- [The Price of Progress: Algorithmic Efficiency and the Falling Cost of AI Inference](https://arxiv.org/abs/2511.23455v1)
- [Who owns the code AI writes?](/posts/essay-ai-code-ownership/)
