---
title: "This post was a pull request"
description: "I write my blog posts almost like I write code, with drafts, previews, reviews and a release, and AI helps me actually finish them."
pubDate: 2027-01-07
liveFrom: 2027-01-07
category: essay
draft: false
tags: ["ai", "writing", "git", "developer-experience"]
cover: ./revising-with-an-agent.png
coverAlt: Me looking at a laptop with a marked-up draft on one side and a conversation with an AI on the other.
---

This post was already finished. The images were in, the checks were green and it was scheduled for January 7. Then I read it again on Christmas Eve and it felt forced, I had too many things in the same article. So I did what I would have done with code, I left the pull request open and started reworking it.

![Me looking at a laptop with a marked-up draft on one side and a conversation with an AI on the other.](./revising-with-an-agent.png)

## Drafts and pull requests

I'm writing this post with help from AI. I told it what I've been thinking about and got a draft back ... but it felt stiff, more like my interview answers repeated back to me than a story I wanted to share 😅. So I told it what wasn't working and we tried again.

I use AI here on the blog to get thoughts down that I probably wouldn't have written otherwise. I've even got a [voice guide](https://github.com/davelowelarsson/davidlowelarsson.com/blob/main/.claude/skills/draft-post/VOICE.md) and a writing skill to help it get closer to how I write. It still needs me to read it, say when it doesn't sound like me, and work through the words together ... as this post shows 😉.

Then the draft goes into a branch and a pull request, just like code. I get a preview where I can see the images and everything together as a real page, and that's where I saw how this one went from topic to topic and felt a bit incoherent. So I split it in two. When I'm happy I set a date and merge, and the site publishes it by itself when the day comes.

In 2013 I wrote about [moving this site from FTP to Git](/posts/git-the-new-svn/), and that "a workflow that works is never overrated". Back then it was only the code that went through it, now the writing does too.

## What do I trust?

With code I have several steps that help me build confidence. I usually ask for a local review before I push, then a remote agent reviews the PR, and what they find can make the solution better than what we started with. Back in May I found AI reviews were almost never helpful, but now they almost always make the code better ... I can almost count the exceptions on one hand.

We commonly have smoke tests and load tests on the way out too, and "PR apps", preview apps based on a pull request that stand up the whole application and its dependencies. These checks make me trust the system more, but I still need to try the final solution and see if it does what I wanted ... passing tests won't help much if we've built the wrong thing.

![A sketch of the checks used before and after deploying a change.](./checks-around-a-change.png)

It's the same with a post. The checks tell me that the page builds and that a draft doesn't leak out, but not if it's worth reading. For this one I asked a second model for a review, and it pointed out that the writing process, the thing I wanted to write about, was mostly missing. It was right.

I still have to decide though. I wrote about [who owns the code AI writes](/posts/essay-ai-code-ownership/) this summer and I think it's the same here ... my name is on it.

## What does it cost me?

I might not work on my own writing as much. Struggling over a text can offer new insights and entice new ideas and thoughts, and I might be missing some of that now. They still come though, I still think and wonder.

But I also get something finished and published, which was always an issue before. Self-doubt and "is it good enough?" always entered my mind. This feels like a lower bar, if it's not good enough I can always rework it or follow it up with the next one ... it just feels easier, and I actually get things done 😁.

## Released, but not finished

So publishing isn't the end. I fixed typos in that ownership post the same day it went live, and there's now an "updated" date next to the publish date, so it's clear when something has changed.

It's also a safe place to explore this way of working. If an agent gets something wrong here I fix a blog post, nobody loses a service they depend on.

I keep reading about agentic coding, AI factories and how agents will take over more and more. If this is how I work now ... [what do I need to learn?](/posts/essay-what-do-i-need-to-learn-now/) That's the next post.
