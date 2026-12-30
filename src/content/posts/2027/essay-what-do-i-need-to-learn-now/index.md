---
title: "What do I need to learn now?"
description: "Agents write more and more of the code, so what should I learn, what should I lean into, and what happens when things go wrong?"
pubDate: 2027-01-21
liveFrom: 2027-01-21
category: essay
draft: false
tags: ["ai", "software-engineering", "platform-engineering", "devops"]
cover: ./thinking-alongside-an-agent.png
coverAlt: Notes and an AI coding session open while working through an idea.
---

I can't remember when I last wrote code by hand, it feels like a very long time ago. Several coworkers have talked about spending their time reviewing code. We wait for AI to write the code, AI writes the tests, wait for CI, deploy, and then verify. Before, it felt like we were doing something active and engaging ... now it can feel like "prompting", waiting and reading. So much reading 😅 ... and then we do it all over again. And we never really get to pause, to think ... because we get a "poke" by a completed task by the AI which we need to read through.

In [This post was a pull request](/posts/essay-this-post-was-a-pull-request/) I wrote about how I use AI to write this blog, and it left me with a bigger question. If this is how I work now, what do I need to learn?

![Notes and an AI coding session open while working through an idea.](./thinking-alongside-an-agent.png)

## Is my job changing?

I've been leaning into agentic coding. I tried "vibe coding" a couple of years ago but was never happy with it, I want the agents to follow good practices and build something that can stand the test of time. So I set the framework and the rules, and make sure we have tests, linting and the other good coding practices we have been using for ages. It doesn't just write the code and deploy the result, there is a practice, a method, a process.

Viktor Farcic takes that a lot further in [his video about agentic AI for DevOps, SRE and platform engineers](https://www.youtube.com/watch?v=AP3ZJ1B8Bnk). He thinks we stop being the ones who operate the systems, and start designing the system that does the operating. We set the rules for what agents may do on their own, and we still own the outcome.

Nathen Harvey looks at it from another direction. In his [talk about DORA and AI adoption](https://www.infoq.com/presentations/dora-ai-adoption-engineering-performance/) he asks whether it's time for code reviews to go away, and suggests putting that effort into better guardrails and understanding what we're building. If a review is there to share knowledge, I can now ask an agent about the code whenever I need to. But that assumes the code is correct and never has mistakes, and I'm not sure I'm ready to make that assumption 🤔.

## When a change gets cheap

A big migration used to take months. We did it one small piece at a time, partly because it was safer but also because there was no other way to fit it in. Now I think an agent can do a lot of that work in a day or two, and with tests, load tests and PR apps we can check that it works as expected before anyone depends on it.

Uncle Bob has a nice picture of this in [a talk with Matt Pocock](https://www.youtube.com/watch?v=zcLPGC-tvgk&t=2400s). If every change to a house cost one dollar, why would you pay an architect for the perfect plan? You would just build it, walk around in it and move the stairs if they're in the wrong place.

So much of how we work, agile, DevOps, the whole process, is there because building something took a lot of time and effort. The world changed around us while we were building, and stakeholders and users kept expecting something new. If something that took six months now takes two weeks (or two days), that turns the world of coding upside down. But Matt also points out that the planning and the review still take the same time, and we can still build the wrong thing ... so maybe that's where the work is now.

Just last summer I wrote [Who owns the code AI writes?](/posts/essay-ai-code-ownership/), about an experiment I did in the spring. It was a big refactor that worked, but we decided not to merge it because no one in the team could really understand all of it. I still think that was right at the time. But the landscape is changing so fast, and my trust in AI is rising with it, so a bigger and more complicated change might be more viable now than it was then.

## What do I lean into?

Farcic's advice is to go wide, and to earn experience by running real things, watching them break and fixing them. He even mentions a home lab. I like that, because having a constant rubber duck has made it easier to make progress in mine. Before, I might have spent a long time reading docs before making a change, but now I can ask as I go, with some knowledge already in the code, a Markdown file or a skill.

It's also what we practise on our [Game Days](/posts/essay-practising-incidents-together/), where systems actually break and we have to work it out together. An agent can explain almost anything, but we still need the experience and knowledge to "smell" when something seems wrong.

So I think that's what I need to learn now, to lift my perspective and look at the whole picture, a bit like Viktor talks about in his video. When the agents handle the details we need to zoom out, look at bigger pieces of the puzzle and understand more parts of the system.

## What happens when it goes wrong?

Tests were our guardrails before. They allowed several developers to "run" in the same codebase, and they caught something when we missed it. But if an agent writes both the code and the tests, and can change them, how do I know a passing test still checks what I wanted?

When I built [an AI factory in a day](/posts/experiment-ai-factory-in-a-day/) I asked it to make everything green, and it did, dark text on dark green. It was unreadable and the accessibility score was 100, because the check only looked at one pair of colours.

That was a fake landing page. But Farcic points out that agents tend to run on the same few models, so they can fail in the same way at the same time, and they trust what they read. That's a different thing in a system that people depend on.

AI keeps getting better, and [researchers have found](https://arxiv.org/abs/2511.23455) that the price of reaching a given level of model performance has fallen, while the newest models get more expensive to run. So what happens if we lean into this new tool, discard our old ways of working, and then it becomes too expensive for us to use? I don't know if that will happen.

## What do I get to do?

Zooming out might be good ... but I feel like we're losing something along the way, some understanding and love for the code. I miss thinking things through, learning by doing, and getting that "eureka" moment when something clicks.

At the same time, I enjoy how much easier it is to get help and build something useful for other people, and deliver value to our users faster than ever before. I don't know what my role as an engineer (or as a manager or tech lead) will look like in a few years, or if I'll need to do something entirely different, but I want the work to be fun as well as stable and fast. Maybe the parts we enjoy will change too ... we'll see.

## Links

- [Agentic AI for DevOps, SRE, and Platform Engineers Explained](https://www.youtube.com/watch?v=AP3ZJ1B8Bnk), and the [written version](https://devopstoolkit.live/devops/agentic-ai-for-devops-sre-and-platform-engineers-explained)
- [AI is an Amplifier: Scale High Performance, Not Dysfunction](https://www.infoq.com/presentations/dora-ai-adoption-engineering-performance/)
- [Uncle Bob on Software Fundamentals in the Age of AI](https://www.youtube.com/watch?v=zcLPGC-tvgk)
- [The Price of Progress: Price Performance and the Future of AI](https://arxiv.org/abs/2511.23455)
