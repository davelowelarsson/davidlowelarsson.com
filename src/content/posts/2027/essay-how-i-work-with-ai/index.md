---
title: "How I work with AI"
description: "Agents help me build and check things faster, but I'm still thinking about what I learn, what I trust, and where the fun in the work goes."
pubDate: 2027-01-07
category: essay
draft: true
tags: ["ai", "software-engineering", "developer-experience", "devsecops"]
---

I wanted to learn more about WebRTC, so I asked an agent to build a game that used it. I like learning by doing, but this time I didn't do that much of the building myself 😅. I followed along, checked some code, asked for something to read about WebRTC, and then deployed the game to test it.

## TL;DR

AI helps me get from an idea to something working much faster, and the checks it helps with give me more confidence. But when agents write the code and the tests, how do I know we solved the right problem ... and how do we keep the work fun?

<!-- Image placeholder: the game running on the smart TV. Alt: A WebRTC game being tested on a smart TV. -->

The TV I tested on is from 2019 and has an old browser, so I was surprised that the game worked after only one or two iterations. Some interactions weren't what I expected, and debugging the production app on a smart TV was difficult. We made small improvements and could update and try again quickly.

I had a working solution after a couple of hours, but I also missed out on some learning. I didn't expect to understand every detail of WebRTC, and I might only have wanted a high-level understanding anyway. Still, if I'd built it from scratch myself, I know I would have learned more.

I've been leaning into agentic coding. It's been ages since I did any "vibe coding" ... I want the agents to follow good practices and build something that can stand the test of time. I also used them while maintaining my home lab, and having a constant rubber duck makes it easier to make progress. Before, I might have spent a long time reading docs and understanding a whole system before changing anything. Now some of that knowledge is in the code, a Markdown file or a skill, and I can ask as I go.

## What do I trust?

I wrote earlier about [who owns the code AI writes](/posts/essay-ai-code-ownership/), and I'm still thinking about that. When an agent writes the code and the tests, I have less insight into both. Tests can tell me something still works, but the agent might also have changed a test ... so a passing test can give me false confidence.

I usually ask for a local review before pushing, and then a remote agent reviews the PR. What they find builds my confidence. CI runs the tests too, if I haven't run them locally, and we use Trivy and other security checks to look for things we don't want to leave open for nefarious actors. Each check adds something.

We commonly use smoke tests and load tests on the way out, to check what should work and whether an application can handle the load we expect. We didn't do that for the game. Testing the deployed game was where I actually got to see whether it worked as I wanted.

<!-- Image placeholder: the checks around a change, from agent reviews and tests to trying the deployed application. Alt: A sketch of the checks used before and after deploying a change. -->

In his [talk about DORA and AI adoption](https://www.infoq.com/presentations/dora-ai-adoption-engineering-performance/), Nathen Harvey asks whether it's time for code reviews to go away. He suggests putting that effort into better guardrails and understanding what we're building, and talks about working together instead of relying on asynchronous reviews. I see why he's asking, but it makes me uncomfortable.

If a review is there to share knowledge, I can now ask an agent about code at any time. Maybe I don't need the review for that ... assuming the code is correct and never has mistakes. But I worry about losing control, understanding and insight when an agent can make thousands of choices faster than I can read them. How do I notice the one that sends us in the wrong direction?

That direction might not be in the code or a Markdown file yet. Imagine a team moving a Next.js project from the Pages Router to the App Router, one route at a time. If most examples still use the old approach, I suspect an agent might lean into that even when the team wants the new one. I haven't tested that example, but it's the kind of migration I'm thinking about.

And if rebuilding an application against a new goal becomes much cheaper, could we change direction by rebuilding it? I'm not sure when that is practical, or what we would lose along the way.

## What do I get to do?

Several coworkers have talked about spending their time reviewing code. We wait for AI to write the code and tests, wait for CI, deploy, and then verify. Before, it felt active and engaging ... now it can feel like instructing, waiting and reading. So much reading.

I miss having time to think things through, and getting that "eureka" moment when something clicks. At the same time, I enjoy how much easier it is to get help and finish something. My attention is moving towards the application and the problem I'm trying to solve, but the solution and the tools are still intertwined ... and my understanding, ownership and love for the code might change with them.

I don't know what my role as an engineer will look like in a few years, or if I'll need to do something entirely different. I want us to keep delivering things that are stable and useful to the people who use them, but I also want the work to be fun. Maybe the parts we enjoy will change too ... we'll see.

<!-- Image placeholder: a workspace with a notebook or sketch alongside an agent session. Alt: Notes and an AI coding session open while working through an idea. -->

## Links

- [AI is an Amplifier: Scale High Performance, Not Dysfunction](https://www.infoq.com/presentations/dora-ai-adoption-engineering-performance/)
- [Who owns the code AI writes?](/posts/essay-ai-code-ownership/)
