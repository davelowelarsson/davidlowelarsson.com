---
title: "/goal stops when it's getting nowhere"
description: "I had a /goal waiting for a service that was offline, and instead of going on forever Claude Code paused and handed it back to me."
pubDate: 2027-01-14
category: til
draft: true
tags: ["ai", "claude-code", "agents", "developer-experience"]
---

I've started using `/goal` in Claude Code more and more. I tell it what done looks like and it keeps working, turn after turn, until it gets there. But this time the goal needed a service that was offline, so there wasn't much it could do except wait ... and then I got this:

```text
A hook blocked the turn from ending 9 consecutive times, overriding and ending turn.

Goal paused · goal checks kept finding it unmet this turn · send a message to continue
```

Which is awesome! It doesn't just continue in perpetuity, it stops and waits for me.

My first thought was that the agent had realised by itself that it couldn't finish. It's a bit simpler than that 😅. After every turn a separate model checks if the goal is met, and if it isn't, Claude has to keep going. When that has happened eight times in a row, without Claude using a single tool in between, Claude Code ends the turn anyway. So it's a counter, but a very helpful one.

The goal is still set when this happens, so when the service is back I can send a message and it continues. There is another case too, where the model that checks decides that the goal is impossible, and then the goal is cleared instead.

**What I would do differently next time:** put the way out in the goal itself, something like "or stop and tell me if the service doesn't answer". I knew it depended on something that could be offline, I just didn't say so.

## Links

- [Keep Claude working toward a goal](https://code.claude.com/docs/en/goal)
- [Stop hook hits the block cap](https://code.claude.com/docs/en/hooks-guide#stop-hook-hits-the-block-cap)
